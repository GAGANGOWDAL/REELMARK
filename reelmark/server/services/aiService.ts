import { GoogleGenAI } from '@google/genai';
import { findFuzzyCatalogMatch } from '../data/localFilmCatalog.ts';
import type {
  AiConsensus,
  MovieWithStats,
  ReviewRecord,
} from '../../src/types/cinema.ts';

/**
 * Smart Cinema Service (Gemini AI + Zero-Key Fallback)
 * ----------------------------------------------------
 * - If GEMINI_API_KEY is set, uses @google/genai Interactions API (`ai.interactions.create`).
 * - If GEMINI_API_KEY is NOT set (running locally in terminal without any API key),
 *   automatically runs the built-in fuzzy film catalog + public Wikipedia lookup +
 *   local extractive review analyzer so every feature works with zero API keys.
 */
function hasGeminiKey(): boolean {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  return Boolean(apiKey && apiKey !== 'MY_GEMINI_API_KEY');
}

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('GEMINI_API_KEY is not configured.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

export function extractGeminiErrorMessage(err: unknown): string {
  if (!err || typeof err !== 'object') {
    return 'AI service is temporarily unavailable.';
  }
  const anyErr = err as {
    message?: string;
    error?: { message?: string; error?: { message?: string } };
    cause?: { error?: { message?: string }; data$?: { error?: { message?: string } } };
    data$?: { error?: { message?: string } };
  };

  return (
    anyErr.data$?.error?.message ||
    anyErr.cause?.data$?.error?.message ||
    anyErr.cause?.error?.message ||
    anyErr.error?.error?.message ||
    anyErr.error?.message ||
    anyErr.message ||
    'AI service is temporarily unavailable.'
  );
}

async function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function callGeminiJson<T>(params: {
  prompt: string;
  systemInstruction: string;
  schema: Record<string, unknown>;
  fast?: boolean;
}): Promise<T> {
  const ai = getAiClient();

  const attempts: Array<{ model: string; delayMs: number }> = params.fast
    ? [
        { model: 'gemini-3.5-flash-lite', delayMs: 0 },
        { model: 'gemini-4-hydrogen', delayMs: 250 },
      ]
    : [
        { model: 'gemini-4-hydrogen', delayMs: 0 },
        { model: 'gemini-3.5-flash-lite', delayMs: 300 },
      ];

  let lastError: unknown;

  for (const attempt of attempts) {
    if (attempt.delayMs > 0) {
      await sleep(attempt.delayMs);
    }

    try {
      const interaction = await ai.interactions.create({
        model: attempt.model,
        input: params.prompt,
        system_instruction: params.systemInstruction,
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: params.schema,
        },
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        throw new Error('Gemini returned an empty response.');
      }

      return JSON.parse(rawText) as T;
    } catch (err) {
      lastError = err;
    }
  }

  throw new Error(extractGeminiErrorMessage(lastError));
}

function buildLocalReviewConsensus(
  movie: MovieWithStats,
  reviews: ReviewRecord[]
): AiConsensus {
  if (reviews.length === 0) {
    return {
      headline: `${movie.title} awaits its first audience verdict`,
      verdict: `Directed by ${movie.director} (${movie.releaseYear}), ${movie.title} is an intriguing ${movie.language || 'cinema'} ${movie.genre.toLowerCase()} entry. Log the first rating and review below to shape the community consensus.`,
      strengths: [
        `${movie.genre} premise directed by ${movie.director}`,
        `${movie.runtimeMinutes}-minute theatrical pacing`,
      ],
      critiques: ['No audience reviews submitted yet'],
      updatedAt: new Date().toISOString(),
    };
  }

  const avg = movie.averageRating;
  const sorted = [...reviews].sort((a, b) => b.likes - a.likes || b.rating - a.rating);
  const topReview = sorted[0];

  const praiseKeywords: Array<[RegExp, string]> = [
    [/score|music|soundtrack|bgm|song|violin|organ/i, 'Memorable musical score and sound design'],
    [/perform|acting|actor|cast|presence|shobana|fahadh|kamal|rishab/i, 'Standout lead performances'],
    [/direct|screenplay|writ|edit|pacing|climax|ending/i, 'Confident direction and gripping pacing'],
    [/visual|frame|cinematograph|atmosphere|shot/i, 'Immersive cinematography and atmosphere'],
    [/emotion|heart|family|love|tears|touching/i, 'Strong emotional core that resonates with viewers'],
  ];

  const combinedText = reviews.map((r) => r.comment).join(' ');
  const detectedStrengths = praiseKeywords
    .filter(([rx]) => rx.test(combinedText))
    .map(([, label]) => label)
    .slice(0, 3);

  if (detectedStrengths.length === 0) {
    detectedStrengths.push(
      `Strong ${avg.toFixed(1)}/5 average score across ${reviews.length} viewer${reviews.length > 1 ? 's' : ''}`,
      `Highlighted by reviewers like ${topReview.authorName}`
    );
  }

  const lowerRated = reviews.filter((r) => r.rating <= 3.0);
  const critiques =
    lowerRated.length > 0
      ? [
          `${lowerRated.length} viewer${lowerRated.length > 1 ? 's' : ''} felt the pacing or tone was uneven`,
        ]
      : [
          avg >= 4.5
            ? 'Few reservations noted—viewers overwhelmingly recommend watching in full'
            : 'May appeal most to fans of character-driven storytelling',
        ];

  const toneWord =
    avg >= 4.5
      ? 'near-universal acclaim'
      : avg >= 3.8
      ? 'strong audience praise'
      : avg >= 3.0
      ? 'warmly mixed reception'
      : 'divided audience reactions';

  const topSnippet =
    topReview.comment.length > 115
      ? `${topReview.comment.slice(0, 112).trim()}...`
      : topReview.comment;

  return {
    headline: `${movie.title} earns ${toneWord} at ${avg.toFixed(1)}/5`,
    verdict: `Across ${reviews.length} community review${reviews.length > 1 ? 's' : ''}, viewers highlight ${movie.director}'s craftsmanship and emotional impact. Top-liked reviewer ${topReview.authorName} notes: "${topSnippet}"`,
    strengths: detectedStrengths,
    critiques,
    updatedAt: new Date().toISOString(),
  };
}

export async function generateMovieConsensus(
  movie: MovieWithStats,
  reviews: ReviewRecord[]
): Promise<AiConsensus> {
  if (!hasGeminiKey()) {
    return buildLocalReviewConsensus(movie, reviews);
  }

  const reviewDigest =
    reviews.length > 0
      ? reviews
          .slice(0, 20)
          .map(
            (r, i) =>
              `Review ${i + 1} (${r.rating}/5 stars by ${r.authorName}): "${r.comment}"`
          )
          .join('\n')
      : 'No user reviews logged yet. Base preliminary impression strictly on the synopsis and genre.';

  const prompt = `Summarize the audience reception for "${movie.title}" (${movie.releaseYear}, directed by ${movie.director}, ${movie.genre}).
Synopsis: ${movie.synopsis}
Average Rating: ${movie.averageRating}/5 across ${movie.reviewCount} reviews.

Reviews:
${reviewDigest}`;

  try {
    const parsed = await callGeminiJson<Omit<AiConsensus, 'updatedAt'>>({
      prompt,
      systemInstruction:
        'You are a concise film critic writing a balanced Critics Consensus grounded strictly in the provided reviews.',
      schema: {
        type: 'object',
        properties: {
          headline: {
            type: 'string',
            description: 'A punchy 8-14 word editorial headline summarizing consensus.',
          },
          verdict: {
            type: 'string',
            description: 'A 2-sentence balanced summary of what reviewers agree on.',
          },
          strengths: {
            type: 'array',
            items: { type: 'string' },
            description: '2 to 3 specific praised elements.',
          },
          critiques: {
            type: 'array',
            items: { type: 'string' },
            description: '1 to 2 common reservations noted by viewers.',
          },
        },
        required: ['headline', 'verdict', 'strengths', 'critiques'],
      },
    });

    return {
      headline: parsed.headline,
      verdict: parsed.verdict,
      strengths: Array.isArray(parsed.strengths) ? parsed.strengths.slice(0, 4) : [],
      critiques: Array.isArray(parsed.critiques) ? parsed.critiques.slice(0, 3) : [],
      updatedAt: new Date().toISOString(),
    };
  } catch {
    return buildLocalReviewConsensus(movie, reviews);
  }
}

async function fetchWikipediaSummaryPoster(pageTitle: string): Promise<{
  posterUrl: string;
  resolvedTitle: string;
  extract?: string;
} | null> {
  const cleanTitle = pageTitle.trim().replace(/ /g, '_');
  if (!cleanTitle) return null;

  try {
    const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(cleanTitle)}`;
    const res = await fetch(url, {
      headers: { 'User-Agent': 'Reelmark/1.0 (student-mern-project)' },
    });
    if (!res.ok) return null;

    const data = (await res.json()) as {
      title?: string;
      extract?: string;
      originalimage?: { source?: string };
      thumbnail?: { source?: string };
    };

    const rawImg = data.originalimage?.source || data.thumbnail?.source;
    if (!rawImg) return null;

    const cleanImg = rawImg.split('?')[0];
    return {
      posterUrl: cleanImg,
      resolvedTitle: data.title || pageTitle,
      extract: data.extract,
    };
  } catch {
    return null;
  }
}

async function searchWikipediaPoster(query: string): Promise<{
  posterUrl: string;
  resolvedTitle: string;
  extract?: string;
} | null> {
  try {
    const url = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
      query
    )}&srlimit=3&format=json`;
    const res = await fetch(url, {
      headers: { 'User-Agent': 'Reelmark/1.0 (student-mern-project)' },
    });
    if (!res.ok) return null;

    const text = await res.text();
    if (!text.trim().startsWith('{')) return null;

    const data = JSON.parse(text) as {
      query?: { search?: Array<{ title?: string }> };
    };

    const hits = data.query?.search ?? [];
    for (const hit of hits) {
      if (!hit.title) continue;
      const found = await fetchWikipediaSummaryPoster(hit.title);
      if (found) return found;
    }
    return null;
  } catch {
    return null;
  }
}

export async function findMoviePosterFromNet(input: {
  title: string;
  director?: string;
  releaseYear?: number;
  language?: string;
}): Promise<{ posterUrl: string; sourceTitle: string }> {
  // 1. Instant local catalog check (works offline & with zero API keys)
  const localMatch = findFuzzyCatalogMatch(input.title);
  if (
    localMatch &&
    (!input.releaseYear || Math.abs(localMatch.releaseYear - input.releaseYear) <= 2)
  ) {
    return {
      posterUrl: localMatch.posterUrl,
      sourceTitle: `${localMatch.title} (${localMatch.releaseYear})`,
    };
  }

  // 2. If Gemini API key is configured, let Gemini propose exact Wikipedia article titles
  if (hasGeminiKey()) {
    try {
      const aiPlan = await callGeminiJson<{
        candidateTitles: string[];
        searchQuery: string;
      }>({
        prompt: `Identify the exact English Wikipedia article titles for this movie so we can fetch its official poster:
Title: "${input.title}"
Director: ${input.director || 'Unknown'}
Year: ${input.releaseYear || 'Unknown'}
Language: ${input.language || 'Unknown'}`,
        systemInstruction:
          'You are a film archivist. Return up to 3 likely English Wikipedia article titles for the exact movie (e.g. "Kantara (2022 film)", "Kantara (film)", "Interstellar (film)") and a concise Wikipedia search query.',
        fast: true,
        schema: {
          type: 'object',
          properties: {
            candidateTitles: {
              type: 'array',
              items: { type: 'string' },
              description: '1 to 3 exact English Wikipedia page titles for the film.',
            },
            searchQuery: {
              type: 'string',
              description: 'A fallback Wikipedia search query like "Kantara 2022 Kannada film".',
            },
          },
          required: ['candidateTitles', 'searchQuery'],
        },
      });

      const candidates = Array.isArray(aiPlan.candidateTitles) ? aiPlan.candidateTitles : [];
      for (const candidate of candidates) {
        const match = await fetchWikipediaSummaryPoster(candidate);
        if (match) {
          return {
            posterUrl: match.posterUrl,
            sourceTitle: match.resolvedTitle,
          };
        }
      }

      if (aiPlan.searchQuery) {
        const searched = await searchWikipediaPoster(aiPlan.searchQuery);
        if (searched) {
          return {
            posterUrl: searched.posterUrl,
            sourceTitle: searched.resolvedTitle,
          };
        }
      }
    } catch {
      // Fall through to zero-key Wikipedia search below
    }
  }

  // 3. Zero-API-key public Wikipedia lookup
  const directCandidates = [
    input.releaseYear ? `${input.title} (${input.releaseYear} film)` : '',
    `${input.title} (film)`,
    input.title,
  ].filter(Boolean);

  for (const candidate of directCandidates) {
    const match = await fetchWikipediaSummaryPoster(candidate);
    if (match) {
      return {
        posterUrl: match.posterUrl,
        sourceTitle: match.resolvedTitle,
      };
    }
  }

  const fallbackQuery = `${input.title} ${input.releaseYear || ''} ${input.language || ''} film`.trim();
  const searched = await searchWikipediaPoster(fallbackQuery);
  if (searched) {
    return {
      posterUrl: searched.posterUrl,
      sourceTitle: searched.resolvedTitle,
    };
  }

  throw new Error(
    `Could not find a poster online for "${input.title}". Use Browse Image or paste an image URL.`
  );
}

export interface AutofilledMovieInfo {
  title: string;
  director: string;
  releaseYear: number;
  runtimeMinutes: number;
  genre: string;
  language: string;
  synopsis: string;
  posterUrl: string;
  sourceTitle: string;
}

function toTitleCase(input: string): string {
  return input
    .trim()
    .split(/\s+/)
    .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : ''))
    .join(' ');
}

async function autofillWithoutApiKey(rawQuery: string): Promise<AutofilledMovieInfo> {
  // 1. Check built-in local catalog + fuzzy typo/spacing matcher first
  const localMatch = findFuzzyCatalogMatch(rawQuery);
  if (localMatch) {
    return {
      title: localMatch.title,
      director: localMatch.director,
      releaseYear: localMatch.releaseYear,
      runtimeMinutes: localMatch.runtimeMinutes,
      genre: localMatch.genre,
      language: localMatch.language,
      synopsis: localMatch.synopsis,
      posterUrl: localMatch.posterUrl,
      sourceTitle: `${localMatch.title} (built-in catalog)`,
    };
  }

  // 2. Otherwise try public Wikipedia search + summary (no API key needed)
  const noSpace = rawQuery.replace(/\s+/g, '');
  const wikiMatch =
    (await searchWikipediaPoster(`${rawQuery} film`)) ||
    (noSpace !== rawQuery ? await searchWikipediaPoster(`${noSpace} film`) : null);

  if (wikiMatch) {
    const cleanTitle = wikiMatch.resolvedTitle.replace(/\s*\([^)]*film[^)]*\)/i, '').trim();
    const extract = wikiMatch.extract || '';
    const yearMatch = extract.match(/\b(19\d{2}|20\d{2})\b/);
    const dirMatch = extract.match(/directed by ([A-Z][a-zA-Z.\-']+(?:\s+[A-Z][a-zA-Z.\-']+){0,3})/i);

    let detectedLanguage = 'English';
    if (/kannada/i.test(extract)) detectedLanguage = 'Kannada';
    else if (/hindi/i.test(extract)) detectedLanguage = 'Hindi';
    else if (/malayalam/i.test(extract)) detectedLanguage = 'Malayalam';
    else if (/tamil/i.test(extract)) detectedLanguage = 'Tamil';

    let detectedGenre = 'Drama';
    if (/science fiction|sci-fi/i.test(extract)) detectedGenre = 'Sci-Fi';
    else if (/thriller/i.test(extract)) detectedGenre = 'Thriller';
    else if (/action/i.test(extract)) detectedGenre = 'Action';
    else if (/romance|romantic/i.test(extract)) detectedGenre = 'Romance';
    else if (/mystery|horror/i.test(extract)) detectedGenre = 'Mystery';

    return {
      title: cleanTitle || toTitleCase(rawQuery),
      director: dirMatch?.[1]?.trim() || '',
      releaseYear: yearMatch ? Number(yearMatch[1]) : new Date().getFullYear(),
      runtimeMinutes: 135,
      genre: detectedGenre,
      language: detectedLanguage,
      synopsis: extract.split(/(?<=[.!?])\s+/).slice(0, 2).join(' '),
      posterUrl: wikiMatch.posterUrl,
      sourceTitle: wikiMatch.resolvedTitle,
    };
  }

  return {
    title: toTitleCase(rawQuery),
    director: '',
    releaseYear: new Date().getFullYear(),
    runtimeMinutes: 120,
    genre: 'Drama',
    language: 'English',
    synopsis: '',
    posterUrl: '',
    sourceTitle: rawQuery,
  };
}

export async function autofillMovieDetails(
  rawQuery: string
): Promise<AutofilledMovieInfo> {
  // Always run zero-key local/Wikipedia path if GEMINI_API_KEY is not configured
  if (!hasGeminiKey()) {
    return autofillWithoutApiKey(rawQuery);
  }

  try {
    const aiResult = await callGeminiJson<{
      title: string;
      director: string;
      releaseYear: number;
      runtimeMinutes: number;
      genre: string;
      language: string;
      synopsis: string;
      candidateTitles: string[];
    }>({
      prompt: `The user typed this movie title (which may contain typos, spacing mistakes, or partial words): "${rawQuery}"

Identify the real movie they mean, fix the spelling of the movie title and director, and provide accurate details.`,
      systemInstruction:
        'You are a cinema database assistant. Fix spelling/spacing mistakes in the user input (e.g. "oppen heimer" -> "Oppenheimer"). Pick genre strictly from: Drama, Sci-Fi, Thriller, Noir, Mystery, Romance, Action. Pick language strictly from: English, Kannada, Hindi, Malayalam, Tamil (or the closest original language). Return 1 to 3 exact English Wikipedia article titles so we can fetch the official poster.',
      fast: true,
      schema: {
        type: 'object',
        properties: {
          title: { type: 'string', description: 'Correctly spelled official movie title.' },
          director: { type: 'string', description: 'Correctly spelled director full name.' },
          releaseYear: { type: 'integer', description: '4-digit theatrical release year.' },
          runtimeMinutes: { type: 'integer', description: 'Runtime in minutes.' },
          genre: {
            type: 'string',
            description: 'One of: Drama, Sci-Fi, Thriller, Noir, Mystery, Romance, Action.',
          },
          language: {
            type: 'string',
            description: 'Primary language, e.g. English, Kannada, Hindi, Malayalam, or Tamil.',
          },
          synopsis: {
            type: 'string',
            description: 'Concise 2-sentence spoiler-free synopsis.',
          },
          candidateTitles: {
            type: 'array',
            items: { type: 'string' },
            description: '1 to 3 likely English Wikipedia article titles for the film.',
          },
        },
        required: [
          'title',
          'director',
          'releaseYear',
          'runtimeMinutes',
          'genre',
          'language',
          'synopsis',
          'candidateTitles',
        ],
      },
    });

    let posterUrl = '';
    let sourceTitle = aiResult.title;

    const candidates = Array.isArray(aiResult.candidateTitles)
      ? aiResult.candidateTitles
      : [];

    for (const candidate of candidates) {
      const match = await fetchWikipediaSummaryPoster(candidate);
      if (match) {
        posterUrl = match.posterUrl;
        sourceTitle = match.resolvedTitle;
        break;
      }
    }

    if (!posterUrl) {
      const localMatch = findFuzzyCatalogMatch(aiResult.title);
      if (localMatch) {
        posterUrl = localMatch.posterUrl;
        sourceTitle = localMatch.title;
      }
    }

    if (!posterUrl) {
      const searched = await searchWikipediaPoster(
        `${aiResult.title} ${aiResult.releaseYear} film`
      );
      if (searched) {
        posterUrl = searched.posterUrl;
        sourceTitle = searched.resolvedTitle;
      }
    }

    return {
      title: aiResult.title,
      director: aiResult.director,
      releaseYear: Number(aiResult.releaseYear) || new Date().getFullYear(),
      runtimeMinutes: Math.max(30, Math.min(480, Number(aiResult.runtimeMinutes) || 120)),
      genre: aiResult.genre || 'Drama',
      language: aiResult.language || 'English',
      synopsis: aiResult.synopsis || '',
      posterUrl,
      sourceTitle,
    };
  } catch {
    return autofillWithoutApiKey(rawQuery);
  }
}
