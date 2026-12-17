import type {
  AiConsensus,
  MovieWithStats,
  ReviewFeedItem,
  ReviewRecord,
} from '../types/cinema';

async function requestJson<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { error?: string }).error || `Request failed (${res.status})`);
  }
  return data as T;
}

export async function fetchMovies(params?: {
  genre?: string;
  language?: string;
  search?: string;
}): Promise<MovieWithStats[]> {
  const qs = new URLSearchParams();
  if (params?.language && params.language !== 'All') qs.set('language', params.language);
  if (params?.genre && params.genre !== 'All') qs.set('genre', params.genre);
  if (params?.search) qs.set('search', params.search);
  const query = qs.toString();
  const data = await requestJson<{ movies: MovieWithStats[] }>(
    `/api/movies${query ? `?${query}` : ''}`
  );
  return data.movies;
}

export async function fetchMovieDetail(movieId: string): Promise<{
  movie: MovieWithStats;
  reviews: ReviewRecord[];
}> {
  return requestJson(`/api/movies/${encodeURIComponent(movieId)}`);
}

export async function createMovie(payload: {
  title: string;
  director: string;
  releaseYear: number;
  runtimeMinutes: number;
  genre: string;
  language: string;
  synopsis: string;
  posterUrl?: string;
  posterPalette: string;
  initialReview?: {
    authorName: string;
    rating: number;
    comment: string;
    containsSpoilers: boolean;
  };
}): Promise<{ movie: MovieWithStats; reviews: ReviewRecord[] }> {
  return requestJson('/api/movies', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export interface AutofillResult {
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

export async function autofillFilmWithAi(query: string): Promise<AutofillResult> {
  return requestJson('/api/ai/autofill-film', {
    method: 'POST',
    body: JSON.stringify({ query }),
  });
}

export async function findPosterWithAi(payload: {
  title: string;
  director?: string;
  releaseYear?: number;
  language?: string;
}): Promise<{ posterUrl: string; sourceTitle: string }> {
  return requestJson('/api/ai/find-poster', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function refreshMoviePosterWithAi(
  movieId: string
): Promise<{ movie: MovieWithStats; sourceTitle: string }> {
  return requestJson(`/api/movies/${encodeURIComponent(movieId)}/ai-poster`, {
    method: 'POST',
  });
}

export async function updateMoviePosterManual(
  movieId: string,
  posterUrl: string
): Promise<{ movie: MovieWithStats }> {
  return requestJson(`/api/movies/${encodeURIComponent(movieId)}/poster`, {
    method: 'PATCH',
    body: JSON.stringify({ posterUrl }),
  });
}

export async function fetchReviewsFeed(): Promise<ReviewFeedItem[]> {
  const data = await requestJson<{ reviews: ReviewFeedItem[] }>('/api/reviews');
  return data.reviews;
}

export async function submitReview(
  movieId: string,
  payload: {
    authorName: string;
    rating: number;
    comment: string;
    containsSpoilers: boolean;
    watchedDate: string;
  }
): Promise<{ review: ReviewRecord; detail: { movie: MovieWithStats; reviews: ReviewRecord[] } }> {
  return requestJson(`/api/movies/${encodeURIComponent(movieId)}/reviews`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function likeReview(reviewId: string): Promise<ReviewRecord> {
  const data = await requestJson<{ review: ReviewRecord }>(
    `/api/reviews/${encodeURIComponent(reviewId)}/like`,
    { method: 'PATCH' }
  );
  return data.review;
}

export async function deleteReview(reviewId: string): Promise<void> {
  await requestJson(`/api/reviews/${encodeURIComponent(reviewId)}`, {
    method: 'DELETE',
  });
}

export async function generateAiConsensus(
  movieId: string
): Promise<{ consensus: AiConsensus; movie: MovieWithStats }> {
  return requestJson(`/api/movies/${encodeURIComponent(movieId)}/ai-consensus`, {
    method: 'POST',
  });
}
