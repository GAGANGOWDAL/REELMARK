import { Router } from 'express';
import {
  addReviewRecord,
  createMovieRecord,
  deleteReviewRecord,
  getMovieDetail,
  likeReviewRecord,
  listAllReviewsFeed,
  listMoviesWithStats,
  saveAiConsensus,
  updateMoviePoster,
} from '../services/repository.ts';
import {
  autofillMovieDetails,
  extractGeminiErrorMessage,
  findMoviePosterFromNet,
  generateMovieConsensus,
} from '../services/aiService.ts';

/**
 * Express REST API Routes (MERN "E" Layer)
 * ----------------------------------------
 * Simple, clear endpoints for logging films, writing reviews, AI autofill, and AI consensus.
 */
const router = Router();

// GET /api/movies — List all films with aggregated rating stats
router.get('/movies', async (req, res) => {
  try {
    const movies = await listMoviesWithStats();
    const genre = typeof req.query.genre === 'string' ? req.query.genre.trim() : '';
    const language = typeof req.query.language === 'string' ? req.query.language.trim() : '';
    const search = typeof req.query.search === 'string' ? req.query.search.trim().toLowerCase() : '';

    let filtered = movies;

    if (language && language !== 'All') {
      filtered = filtered.filter(
        (m) => (m.language || 'English').toLowerCase() === language.toLowerCase()
      );
    }

    if (genre && genre !== 'All') {
      filtered = filtered.filter((m) => m.genre.toLowerCase() === genre.toLowerCase());
    }

    if (search) {
      filtered = filtered.filter(
        (m) =>
          m.title.toLowerCase().includes(search) ||
          m.director.toLowerCase().includes(search) ||
          m.genre.toLowerCase().includes(search) ||
          (m.language || '').toLowerCase().includes(search)
      );
    }

    filtered.sort((a, b) => {
      if (b.averageRating !== a.averageRating) return b.averageRating - a.averageRating;
      return b.reviewCount - a.reviewCount;
    });

    res.json({ movies: filtered });
  } catch (error) {
    console.error('[GET /api/movies]', (error as Error).message);
    res.status(500).json({ error: 'Failed to load films from database.' });
  }
});

// GET /api/movies/:id — Get one film + its reviews
router.get('/movies/:id', async (req, res) => {
  try {
    const detail = await getMovieDetail(req.params.id);
    if (!detail) {
      return res.status(404).json({ error: 'Film not found.' });
    }
    res.json(detail);
  } catch (error) {
    console.error('[GET /api/movies/:id]', (error as Error).message);
    res.status(500).json({ error: 'Failed to load film details.' });
  }
});

// POST /api/ai/autofill-film — Recognize misspelled film title and return corrected details + poster
router.post('/ai/autofill-film', async (req, res) => {
  try {
    const { query } = req.body ?? {};
    if (!query || typeof query !== 'string' || query.trim().length < 2) {
      return res.status(400).json({ error: 'Type at least 2 characters of the film title.' });
    }

    const result = await autofillMovieDetails(query.trim());
    res.json(result);
  } catch (error) {
    const message = extractGeminiErrorMessage(error);
    console.error('[POST /api/ai/autofill-film]', message);
    res.status(500).json({ error: message });
  }
});

// POST /api/ai/find-poster — Use Gemini AI + Wikipedia to find a real movie poster from the net
router.post('/ai/find-poster', async (req, res) => {
  try {
    const { title, director, releaseYear, language } = req.body ?? {};
    if (!title || typeof title !== 'string' || !title.trim()) {
      return res.status(400).json({ error: 'Enter a film title first.' });
    }

    const found = await findMoviePosterFromNet({
      title: title.trim(),
      director: typeof director === 'string' ? director.trim() : undefined,
      releaseYear: Number(releaseYear) || undefined,
      language: typeof language === 'string' ? language.trim() : undefined,
    });

    res.json(found);
  } catch (error) {
    const message = extractGeminiErrorMessage(error);
    console.error('[POST /api/ai/find-poster]', message);
    res.status(500).json({ error: message });
  }
});

// POST /api/movies/:id/ai-poster — Find and save poster for an existing film using AI
router.post('/movies/:id/ai-poster', async (req, res) => {
  try {
    const detail = await getMovieDetail(req.params.id);
    if (!detail) {
      return res.status(404).json({ error: 'Film not found.' });
    }

    const found = await findMoviePosterFromNet({
      title: detail.movie.title,
      director: detail.movie.director,
      releaseYear: detail.movie.releaseYear,
      language: detail.movie.language,
    });

    const updated = await updateMoviePoster(req.params.id, found.posterUrl);
    res.json({ movie: updated, sourceTitle: found.sourceTitle });
  } catch (error) {
    const message = extractGeminiErrorMessage(error);
    console.error('[POST /api/movies/:id/ai-poster]', message);
    res.status(500).json({ error: message });
  }
});

// PATCH /api/movies/:id/poster — Save a user-uploaded or custom poster image URL
router.patch('/movies/:id/poster', async (req, res) => {
  try {
    const { posterUrl } = req.body ?? {};
    if (typeof posterUrl !== 'string' || !posterUrl.trim()) {
      return res.status(400).json({ error: 'Provide a valid poster image or URL.' });
    }

    const clean = posterUrl.trim();
    if (!clean.startsWith('http://') && !clean.startsWith('https://') && !clean.startsWith('data:image/')) {
      return res.status(400).json({ error: 'Poster must be an image upload or an http(s) URL.' });
    }

    const updated = await updateMoviePoster(req.params.id, clean);
    if (!updated) {
      return res.status(404).json({ error: 'Film not found.' });
    }
    res.json({ movie: updated });
  } catch (error) {
    console.error('[PATCH /api/movies/:id/poster]', (error as Error).message);
    res.status(500).json({ error: 'Failed to save poster.' });
  }
});

// POST /api/movies — Log a new film (auto-fetches poster via AI if posterUrl is empty)
router.post('/movies', async (req, res) => {
  try {
    const {
      title,
      director,
      releaseYear,
      runtimeMinutes,
      genre,
      language,
      synopsis,
      posterUrl,
      posterPalette,
      initialReview,
    } = req.body ?? {};

    if (!title || typeof title !== 'string' || !title.trim()) {
      return res.status(400).json({ error: 'Film title is required.' });
    }
    if (!director || typeof director !== 'string' || !director.trim()) {
      return res.status(400).json({ error: 'Director name is required.' });
    }

    const yearNum = Number(releaseYear) || new Date().getFullYear();
    const runtimeNum = Math.max(30, Math.min(480, Number(runtimeMinutes) || 115));
    const filmLang = typeof language === 'string' && language.trim() ? language.trim() : 'English';

    let resolvedPosterUrl = typeof posterUrl === 'string' ? posterUrl.trim() : '';
    if (!resolvedPosterUrl) {
      try {
        const found = await findMoviePosterFromNet({
          title: title.trim(),
          director: director.trim(),
          releaseYear: yearNum,
          language: filmLang,
        });
        resolvedPosterUrl = found.posterUrl;
      } catch {
        // Keep empty string so typographic poster fallback renders cleanly
      }
    }

    const movie = await createMovieRecord({
      title,
      director,
      releaseYear: yearNum,
      runtimeMinutes: runtimeNum,
      genre: typeof genre === 'string' && genre.trim() ? genre.trim() : 'Drama',
      language: filmLang,
      synopsis:
        typeof synopsis === 'string' && synopsis.trim()
          ? synopsis.trim()
          : `${title.trim()} (${yearNum}), directed by ${director.trim()}.`,
      cast: [],
      posterUrl: resolvedPosterUrl,
      posterPalette: typeof posterPalette === 'string' ? posterPalette : 'amber',
    });

    if (
      initialReview &&
      typeof initialReview.comment === 'string' &&
      initialReview.comment.trim()
    ) {
      const ratingNum = Math.max(0.5, Math.min(5, Number(initialReview.rating) || 4));
      await addReviewRecord({
        movieId: movie.id,
        authorName:
          typeof initialReview.authorName === 'string' && initialReview.authorName.trim()
            ? initialReview.authorName.trim()
            : 'Film Lover',
        rating: Math.round(ratingNum * 2) / 2,
        comment: initialReview.comment,
        containsSpoilers: Boolean(initialReview.containsSpoilers),
      });
    }

    const detail = await getMovieDetail(movie.id);
    res.status(201).json(detail);
  } catch (error) {
    console.error('[POST /api/movies]', (error as Error).message);
    res.status(500).json({ error: 'Failed to save film.' });
  }
});

// GET /api/reviews — Global reviews diary feed
router.get('/reviews', async (_req, res) => {
  try {
    const reviews = await listAllReviewsFeed();
    res.json({ reviews });
  } catch (error) {
    console.error('[GET /api/reviews]', (error as Error).message);
    res.status(500).json({ error: 'Failed to load reviews.' });
  }
});

// POST /api/movies/:id/reviews — Add a rating & review for a film
router.post('/movies/:id/reviews', async (req, res) => {
  try {
    const { authorName, rating, comment, containsSpoilers, watchedDate } = req.body ?? {};
    const parsedRating = Number(rating);

    if (!authorName || typeof authorName !== 'string' || !authorName.trim()) {
      return res.status(400).json({ error: 'Please enter your name.' });
    }
    if (!comment || typeof comment !== 'string' || comment.trim().length < 5) {
      return res.status(400).json({ error: 'Review must be at least 5 characters long.' });
    }
    if (Number.isNaN(parsedRating) || parsedRating < 0.5 || parsedRating > 5) {
      return res.status(400).json({ error: 'Rating must be between 0.5 and 5.0 stars.' });
    }

    const normalizedRating = Math.round(parsedRating * 2) / 2;
    const review = await addReviewRecord({
      movieId: req.params.id,
      authorName,
      rating: normalizedRating,
      comment,
      containsSpoilers: Boolean(containsSpoilers),
      watchedDate: typeof watchedDate === 'string' ? watchedDate : undefined,
    });

    if (!review) {
      return res.status(404).json({ error: 'Film not found.' });
    }

    const detail = await getMovieDetail(req.params.id);
    res.status(201).json({ review, detail });
  } catch (error) {
    console.error('[POST /api/movies/:id/reviews]', (error as Error).message);
    res.status(500).json({ error: 'Failed to save review.' });
  }
});

// PATCH /api/reviews/:reviewId/like — Increment review like count
router.patch('/reviews/:reviewId/like', async (req, res) => {
  try {
    const updated = await likeReviewRecord(req.params.reviewId);
    if (!updated) {
      return res.status(404).json({ error: 'Review not found.' });
    }
    res.json({ review: updated });
  } catch (error) {
    console.error('[PATCH /api/reviews/:reviewId/like]', (error as Error).message);
    res.status(500).json({ error: 'Failed to like review.' });
  }
});

// DELETE /api/reviews/:reviewId — Remove a review
router.delete('/reviews/:reviewId', async (req, res) => {
  try {
    const deleted = await deleteReviewRecord(req.params.reviewId);
    if (!deleted) {
      return res.status(404).json({ error: 'Review not found.' });
    }
    res.json({ deleted: true });
  } catch (error) {
    console.error('[DELETE /api/reviews/:reviewId]', (error as Error).message);
    res.status(500).json({ error: 'Failed to delete review.' });
  }
});

// POST /api/movies/:id/ai-consensus — Summarize film reviews using Gemini AI
router.post('/movies/:id/ai-consensus', async (req, res) => {
  try {
    const detail = await getMovieDetail(req.params.id);
    if (!detail) {
      return res.status(404).json({ error: 'Film not found.' });
    }

    const consensus = await generateMovieConsensus(detail.movie, detail.reviews);
    const updatedMovie = await saveAiConsensus(req.params.id, consensus);
    res.json({ consensus, movie: updatedMovie });
  } catch (error) {
    const message = extractGeminiErrorMessage(error);
    console.error('[POST /api/movies/:id/ai-consensus]', message);
    res.status(500).json({ error: message });
  }
});

export default router;
