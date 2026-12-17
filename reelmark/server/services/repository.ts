import fs from 'fs';
import path from 'path';
import { isMongoReady } from '../config/db.ts';
import { MovieModel } from '../models/Movie.ts';
import { ReviewModel } from '../models/Review.ts';
import { SEED_MOVIES, SEED_REVIEWS } from '../data/seedMovies.ts';
import type {
  AiConsensus,
  MovieRecord,
  MovieWithStats,
  RatingBucket,
  ReviewFeedItem,
  ReviewRecord,
} from '../../src/types/cinema.ts';

const LOCAL_DB_PATH = path.resolve(process.cwd(), 'server', 'data', 'local-db.json');

interface LocalStore {
  movies: MovieRecord[];
  reviews: ReviewRecord[];
}

function readLocalStore(): LocalStore {
  if (!fs.existsSync(LOCAL_DB_PATH)) {
    const initial: LocalStore = {
      movies: SEED_MOVIES,
      reviews: SEED_REVIEWS,
    };
    fs.mkdirSync(path.dirname(LOCAL_DB_PATH), { recursive: true });
    fs.writeFileSync(LOCAL_DB_PATH, JSON.stringify(initial, null, 2), 'utf-8');
    return initial;
  }

  try {
    const raw = fs.readFileSync(LOCAL_DB_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as LocalStore;
    return {
      movies: Array.isArray(parsed.movies) ? parsed.movies : [],
      reviews: Array.isArray(parsed.reviews) ? parsed.reviews : [],
    };
  } catch {
    return { movies: SEED_MOVIES, reviews: SEED_REVIEWS };
  }
}

function writeLocalStore(store: LocalStore): void {
  fs.mkdirSync(path.dirname(LOCAL_DB_PATH), { recursive: true });
  fs.writeFileSync(LOCAL_DB_PATH, JSON.stringify(store, null, 2), 'utf-8');
}

function buildRatingDistribution(reviews: ReviewRecord[]): RatingBucket[] {
  const steps = [0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5];
  return steps.map((stars) => ({
    stars,
    count: reviews.filter((r) => Math.abs(r.rating - stars) < 0.01).length,
  }));
}

function computeMovieStats(movie: MovieRecord, allReviews: ReviewRecord[]): MovieWithStats {
  const movieReviews = allReviews.filter((r) => r.movieId === movie.id);
  const reviewCount = movieReviews.length;
  const averageRating =
    reviewCount > 0
      ? Number((movieReviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount).toFixed(2))
      : 0;

  return {
    ...movie,
    averageRating,
    reviewCount,
    ratingDistribution: buildRatingDistribution(movieReviews),
  };
}

const LEGACY_FAKE_IDS = new Set([
  'meridian-dusk',
  'velvet-rain',
  'glass-harbor',
  'clockwork-conservatory',
  'static-frequency',
  'paper-projectionist',
  'cinder-train',
  'blue-hour-letters',
  'lll-mxqj5en8',
]);

export async function ensureSeedData(): Promise<void> {
  if (isMongoReady()) {
    await MovieModel.deleteMany({ id: { $in: Array.from(LEGACY_FAKE_IDS) } });
    await ReviewModel.deleteMany({ movieId: { $in: Array.from(LEGACY_FAKE_IDS) } });
    const existingCount = await MovieModel.countDocuments();
    if (existingCount === 0) {
      await MovieModel.insertMany(SEED_MOVIES);
      await ReviewModel.insertMany(SEED_REVIEWS);
      console.log('[DB] Seeded MongoDB with real English, Kannada, Hindi, Malayalam, and Tamil films.');
    } else {
      for (const seed of SEED_MOVIES) {
        if (seed.posterUrl) {
          await MovieModel.updateOne(
            { id: seed.id, $or: [{ posterUrl: '' }, { posterUrl: { $exists: false } }] },
            { $set: { posterUrl: seed.posterUrl } }
          );
        }
      }
      await MovieModel.updateMany(
        { backdropUrl: '/src/assets/images/hero_cinema_still_1797447448619.jpg' },
        { $unset: { backdropUrl: '' } }
      );
    }
    return;
  }

  const store = readLocalStore();
  const seedPosterMap = new Map(SEED_MOVIES.map((s) => [s.id, s.posterUrl || '']));
  const hasLegacyFake = store.movies.some((m) => LEGACY_FAKE_IDS.has(m.id));
  let updatedAny = false;

  const cleanedMovies = store.movies
    .filter((m) => !LEGACY_FAKE_IDS.has(m.id))
    .map((m) => {
      let next = m;
      const seedPoster = seedPosterMap.get(m.id);
      if (!m.posterUrl && seedPoster) {
        updatedAny = true;
        next = { ...next, posterUrl: seedPoster };
      }
      if (m.backdropUrl === '/src/assets/images/hero_cinema_still_1797447448619.jpg') {
        updatedAny = true;
        const { backdropUrl: _removed, ...rest } = next;
        next = rest;
      }
      return next;
    });

  if (hasLegacyFake || updatedAny || cleanedMovies.length === 0) {
    const keptReviews = store.reviews.filter((r) => !LEGACY_FAKE_IDS.has(r.movieId));
    const existingIds = new Set(cleanedMovies.map((m) => m.id));
    const missingSeedMovies = SEED_MOVIES.filter((m) => !existingIds.has(m.id));
    const existingReviewIds = new Set(keptReviews.map((r) => r.id));
    const missingSeedReviews = SEED_REVIEWS.filter((r) => !existingReviewIds.has(r.id));

    writeLocalStore({
      movies: [...cleanedMovies, ...missingSeedMovies],
      reviews: [...keptReviews, ...missingSeedReviews],
    });
  }
}

export async function listMoviesWithStats(): Promise<MovieWithStats[]> {
  if (isMongoReady()) {
    const [movies, reviews] = await Promise.all([
      MovieModel.find().lean<MovieRecord[]>(),
      ReviewModel.find().lean<ReviewRecord[]>(),
    ]);
    return movies.map((m) => computeMovieStats(m, reviews));
  }

  const store = readLocalStore();
  return store.movies.map((m) => computeMovieStats(m, store.reviews));
}

export async function getMovieDetail(movieId: string): Promise<{
  movie: MovieWithStats;
  reviews: ReviewRecord[];
} | null> {
  if (isMongoReady()) {
    const movie = await MovieModel.findOne({ id: movieId }).lean<MovieRecord | null>();
    if (!movie) return null;
    const reviews = await ReviewModel.find({ movieId })
      .sort({ createdAt: -1 })
      .lean<ReviewRecord[]>();
    return {
      movie: computeMovieStats(movie, reviews),
      reviews,
    };
  }

  const store = readLocalStore();
  const movie = store.movies.find((m) => m.id === movieId);
  if (!movie) return null;
  const reviews = store.reviews
    .filter((r) => r.movieId === movieId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return {
    movie: computeMovieStats(movie, reviews),
    reviews,
  };
}

export async function createMovieRecord(input: {
  title: string;
  director: string;
  releaseYear: number;
  runtimeMinutes: number;
  genre: string;
  language?: string;
  synopsis: string;
  cast: string[];
  posterUrl?: string;
  posterPalette?: string;
}): Promise<MovieRecord> {
  const slugBase = input.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 32);

  const newMovie: MovieRecord = {
    id: `${slugBase || 'film'}-${Date.now().toString(36)}`,
    title: input.title.trim(),
    director: input.director.trim(),
    releaseYear: input.releaseYear,
    runtimeMinutes: input.runtimeMinutes,
    genre: input.genre.trim(),
    language: input.language?.trim() || 'English',
    synopsis: input.synopsis.trim(),
    cast: input.cast,
    posterUrl: input.posterUrl?.trim() || '',
    posterPalette: input.posterPalette || 'amber',
    inWatchlist: false,
    aiConsensus: null,
    createdAt: new Date().toISOString(),
  };

  if (isMongoReady()) {
    await MovieModel.create(newMovie);
    return newMovie;
  }

  const store = readLocalStore();
  store.movies.unshift(newMovie);
  writeLocalStore(store);
  return newMovie;
}

export async function updateMoviePoster(
  movieId: string,
  posterUrl: string
): Promise<MovieWithStats | null> {
  if (isMongoReady()) {
    const movie = await MovieModel.findOneAndUpdate(
      { id: movieId },
      { posterUrl },
      { new: true }
    ).lean<MovieRecord | null>();
    if (!movie) return null;
    const reviews = await ReviewModel.find({ movieId }).lean<ReviewRecord[]>();
    return computeMovieStats(movie, reviews);
  }

  const store = readLocalStore();
  const idx = store.movies.findIndex((m) => m.id === movieId);
  if (idx === -1) return null;
  store.movies[idx].posterUrl = posterUrl;
  writeLocalStore(store);
  return computeMovieStats(store.movies[idx], store.reviews);
}

export async function toggleMovieWatchlist(movieId: string): Promise<MovieWithStats | null> {
  if (isMongoReady()) {
    const movie = await MovieModel.findOne({ id: movieId });
    if (!movie) return null;
    movie.inWatchlist = !movie.inWatchlist;
    await movie.save();
    const reviews = await ReviewModel.find({ movieId }).lean<ReviewRecord[]>();
    return computeMovieStats(movie.toObject() as MovieRecord, reviews);
  }

  const store = readLocalStore();
  const idx = store.movies.findIndex((m) => m.id === movieId);
  if (idx === -1) return null;
  store.movies[idx].inWatchlist = !store.movies[idx].inWatchlist;
  writeLocalStore(store);
  return computeMovieStats(store.movies[idx], store.reviews);
}

export async function saveAiConsensus(
  movieId: string,
  consensus: AiConsensus
): Promise<MovieWithStats | null> {
  if (isMongoReady()) {
    const movie = await MovieModel.findOneAndUpdate(
      { id: movieId },
      { aiConsensus: consensus },
      { new: true }
    ).lean<MovieRecord | null>();
    if (!movie) return null;
    const reviews = await ReviewModel.find({ movieId }).lean<ReviewRecord[]>();
    return computeMovieStats(movie, reviews);
  }

  const store = readLocalStore();
  const idx = store.movies.findIndex((m) => m.id === movieId);
  if (idx === -1) return null;
  store.movies[idx].aiConsensus = consensus;
  writeLocalStore(store);
  return computeMovieStats(store.movies[idx], store.reviews);
}

export async function listAllReviewsFeed(): Promise<ReviewFeedItem[]> {
  let movies: MovieRecord[];
  let reviews: ReviewRecord[];

  if (isMongoReady()) {
    [movies, reviews] = await Promise.all([
      MovieModel.find().lean<MovieRecord[]>(),
      ReviewModel.find().sort({ createdAt: -1 }).lean<ReviewRecord[]>(),
    ]);
  } else {
    const store = readLocalStore();
    movies = store.movies;
    reviews = [...store.reviews].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  const movieMap = new Map(movies.map((m) => [m.id, m]));
  const feed: ReviewFeedItem[] = [];
  for (const r of reviews) {
    const movie = movieMap.get(r.movieId);
    if (!movie) continue;
    feed.push({
      ...r,
      movieTitle: movie.title,
      movieYear: movie.releaseYear,
      movieGenre: movie.genre,
      movieLanguage: movie.language || 'English',
      ...(movie.posterUrl ? { moviePosterUrl: movie.posterUrl } : {}),
      ...(movie.posterPalette ? { moviePosterPalette: movie.posterPalette } : {}),
    });
  }
  return feed;
}

export async function addReviewRecord(input: {
  movieId: string;
  authorName: string;
  rating: number;
  comment: string;
  containsSpoilers: boolean;
  watchedDate?: string;
}): Promise<ReviewRecord | null> {
  const review: ReviewRecord = {
    id: `rev-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    movieId: input.movieId,
    authorName: input.authorName.trim(),
    rating: input.rating,
    comment: input.comment.trim(),
    containsSpoilers: input.containsSpoilers,
    watchedDate: input.watchedDate || new Date().toISOString().slice(0, 10),
    likes: 0,
    createdAt: new Date().toISOString(),
  };

  if (isMongoReady()) {
    const exists = await MovieModel.exists({ id: input.movieId });
    if (!exists) return null;
    await ReviewModel.create(review);
    return review;
  }

  const store = readLocalStore();
  const movieExists = store.movies.some((m) => m.id === input.movieId);
  if (!movieExists) return null;
  store.reviews.unshift(review);
  writeLocalStore(store);
  return review;
}

export async function likeReviewRecord(reviewId: string): Promise<ReviewRecord | null> {
  if (isMongoReady()) {
    return ReviewModel.findOneAndUpdate(
      { id: reviewId },
      { $inc: { likes: 1 } },
      { new: true }
    ).lean<ReviewRecord | null>();
  }

  const store = readLocalStore();
  const idx = store.reviews.findIndex((r) => r.id === reviewId);
  if (idx === -1) return null;
  store.reviews[idx].likes += 1;
  writeLocalStore(store);
  return store.reviews[idx];
}

export async function deleteReviewRecord(reviewId: string): Promise<boolean> {
  if (isMongoReady()) {
    const res = await ReviewModel.deleteOne({ id: reviewId });
    return res.deletedCount > 0;
  }

  const store = readLocalStore();
  const before = store.reviews.length;
  store.reviews = store.reviews.filter((r) => r.id !== reviewId);
  if (store.reviews.length === before) return false;
  writeLocalStore(store);
  return true;
}
