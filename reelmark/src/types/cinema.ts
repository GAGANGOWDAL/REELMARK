export interface AiConsensus {
  headline: string;
  verdict: string;
  strengths: string[];
  critiques: string[];
  updatedAt: string;
}

export interface MovieRecord {
  id: string;
  title: string;
  director: string;
  releaseYear: number;
  runtimeMinutes: number;
  genre: string;
  language: string;
  synopsis: string;
  cast: string[];
  posterUrl?: string;
  backdropUrl?: string;
  posterPalette?: string;
  inWatchlist: boolean;
  isFeatured?: boolean;
  aiConsensus?: AiConsensus | null;
  createdAt: string;
}

export interface ReviewRecord {
  id: string;
  movieId: string;
  authorName: string;
  rating: number;
  comment: string;
  containsSpoilers: boolean;
  watchedDate: string;
  likes: number;
  createdAt: string;
}

export interface RatingBucket {
  stars: number;
  count: number;
}

export interface MovieWithStats extends MovieRecord {
  averageRating: number;
  reviewCount: number;
  ratingDistribution: RatingBucket[];
}

export interface ReviewFeedItem extends ReviewRecord {
  movieTitle: string;
  movieYear: number;
  movieGenre: string;
  movieLanguage?: string;
  moviePosterUrl?: string;
  moviePosterPalette?: string;
}

export interface AiRecommendationItem {
  title: string;
  year: number;
  director: string;
  inCatalog: boolean;
  catalogMovieId?: string;
  matchReason: string;
  moodTag: string;
}

export interface AiRecommendationResponse {
  curatorNote: string;
  recommendations: AiRecommendationItem[];
}
