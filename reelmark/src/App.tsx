import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Loader2, Plus, Search } from 'lucide-react';
import {
  fetchMovies,
  fetchReviewsFeed,
  likeReview,
} from './api/cinemaApi';
import { AddFilmModal } from './components/AddFilmModal';
import { FilmDetailModal } from './components/FilmDetailModal';
import { FilmPoster } from './components/FilmPoster';
import { ReviewsDiaryView } from './components/ReviewsDiaryView';
import { StarRatingDisplay } from './components/StarRating';
import type { MovieWithStats, ReviewFeedItem } from './types/cinema';

type ActiveTab = 'films' | 'reviews';

const LANGUAGE_FILTERS = ['All', 'English', 'Kannada', 'Hindi', 'Malayalam', 'Tamil'];
const GENRE_FILTERS = ['All', 'Sci-Fi', 'Drama', 'Thriller', 'Action', 'Mystery', 'Romance'];

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('films');
  const [movies, setMovies] = useState<MovieWithStats[]>([]);
  const [reviewsFeed, setReviewsFeed] = useState<ReviewFeedItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  // Filters
  const [selectedLanguage, setSelectedLanguage] = useState('All');
  const [selectedGenre, setSelectedGenre] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Modals
  const [selectedMovieId, setSelectedMovieId] = useState<string | null>(null);
  const [showAddFilm, setShowAddFilm] = useState(false);

  const loadData = useCallback(async () => {
    setLoadError('');
    try {
      const [movieList, feedList] = await Promise.all([
        fetchMovies(),
        fetchReviewsFeed(),
      ]);
      setMovies(movieList);
      setReviewsFeed(feedList);
    } catch (err) {
      setLoadError((err as Error).message || 'Unable to connect to server.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleLikeFeedReview = useCallback(async (reviewId: string) => {
    const updated = await likeReview(reviewId);
    setReviewsFeed((prev) =>
      prev.map((item) =>
        item.id === reviewId ? { ...item, likes: updated.likes } : item
      )
    );
  }, []);

  const featuredFilm = useMemo(() => {
    return movies.find((m) => m.isFeatured) || movies[0] || null;
  }, [movies]);

  const filteredMovies = useMemo(() => {
    let list = [...movies];

    if (selectedLanguage !== 'All') {
      list = list.filter(
        (m) => (m.language || 'English').toLowerCase() === selectedLanguage.toLowerCase()
      );
    }

    if (selectedGenre !== 'All') {
      list = list.filter(
        (m) => m.genre.toLowerCase() === selectedGenre.toLowerCase()
      );
    }

    const q = searchQuery.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (m) =>
          m.title.toLowerCase().includes(q) ||
          m.director.toLowerCase().includes(q) ||
          m.genre.toLowerCase().includes(q) ||
          (m.language || '').toLowerCase().includes(q)
      );
    }

    return list;
  }, [movies, selectedLanguage, selectedGenre, searchQuery]);

  return (
    <div className="min-h-screen flex flex-col bg-[#0B0D11] text-[#F3F4F6]">
      {/* Simple 3-Zone Top Bar */}
      <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#0B0D11]/95 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => setActiveTab('films')}
            className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded"
          >
            Reelmark
          </button>

          <nav aria-label="Primary navigation" className="flex items-center gap-6 text-sm font-medium">
            <button
              type="button"
              onClick={() => setActiveTab('films')}
              className={`py-1 whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                activeTab === 'films'
                  ? 'border-amber-400 text-white'
                  : 'border-transparent text-zinc-400 hover:text-zinc-100'
              }`}
            >
              Films
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('reviews')}
              className={`py-1 whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                activeTab === 'reviews'
                  ? 'border-amber-400 text-white'
                  : 'border-transparent text-zinc-400 hover:text-zinc-100'
              }`}
            >
              Recent Reviews
            </button>
          </nav>

          <button
            type="button"
            onClick={() => setShowAddFilm(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="h-4 w-4 shrink-0" />
            <span>Log a Film</span>
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-10">
        {loading ? (
          <div className="flex items-center justify-center py-32 gap-3 text-zinc-400">
            <Loader2 className="h-5 w-5 animate-spin text-amber-400" />
            <span className="text-sm">Loading films...</span>
          </div>
        ) : loadError ? (
          <div className="border border-rose-500/30 bg-rose-500/10 rounded-xl p-8 text-center space-y-4">
            <p className="text-sm text-rose-300">{loadError}</p>
            <button
              type="button"
              onClick={loadData}
              className="px-4 py-2 rounded-lg bg-amber-500 text-zinc-950 text-sm font-semibold"
            >
              Retry
            </button>
          </div>
        ) : (
          <>
            {activeTab === 'films' && (
              <>
                {/* Featured Film Spotlight */}
                {featuredFilm && (
                  <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
                    <div className="lg:col-span-5 flex flex-col justify-between space-y-5 py-1">
                      <div className="space-y-3">
                        <p className="text-xs font-mono text-amber-400 tabular-nums">
                          Featured Film · {featuredFilm.releaseYear} · {featuredFilm.language || 'English'}
                        </p>

                        <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-white leading-[1.08] text-balance">
                          {featuredFilm.title}
                        </h1>

                        <p className="text-sm text-zinc-400">
                          Directed by {featuredFilm.director} · {featuredFilm.runtimeMinutes}m · {featuredFilm.genre}
                        </p>

                        <p className="text-[15px] leading-relaxed text-zinc-300 max-w-prose">
                          {featuredFilm.synopsis}
                        </p>
                      </div>

                      <div className="space-y-4 pt-2">
                        <div className="flex items-center gap-3">
                          <StarRatingDisplay rating={featuredFilm.averageRating} size="md" />
                          <span className="font-mono text-sm font-semibold tabular-nums text-amber-400">
                            {featuredFilm.averageRating.toFixed(1)}
                          </span>
                          <span className="text-xs text-zinc-400 font-mono tabular-nums">
                            ({featuredFilm.reviewCount} reviews)
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                          <button
                            type="button"
                            onClick={() => setSelectedMovieId(featuredFilm.id)}
                            className="px-5 py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-zinc-950 font-semibold text-sm transition-colors whitespace-nowrap"
                          >
                            Rate &amp; Review
                          </button>

                          <button
                            type="button"
                            onClick={() => setShowAddFilm(true)}
                            className="px-4 py-2.5 rounded-lg border border-white/10 bg-[#131720] hover:bg-[#191E2A] text-zinc-200 text-sm font-medium transition-colors whitespace-nowrap"
                          >
                            Log Another Film
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="lg:col-span-7">
                      <button
                        type="button"
                        onClick={() => setSelectedMovieId(featuredFilm.id)}
                        className="relative w-full h-full min-h-[280px] sm:min-h-[360px] rounded-2xl overflow-hidden border border-white/10 bg-[#11151E] group flex items-center justify-center p-6 sm:p-8 text-left"
                      >
                        {/* Ambient blurred glow from the featured film's real poster */}
                        {featuredFilm.posterUrl && (
                          <img
                            src={featuredFilm.posterUrl}
                            alt=""
                            aria-hidden="true"
                            referrerPolicy="no-referrer"
                            className="absolute inset-0 w-full h-full object-cover scale-125 blur-2xl opacity-35"
                          />
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-[#0B0D11]/55 to-[#0B0D11]/45" />

                        <div className="relative z-10 flex flex-col sm:flex-row items-center gap-6 sm:gap-8 w-full justify-center sm:justify-between">
                          <div className="w-44 sm:w-52 aspect-[2/3] rounded-xl overflow-hidden border border-white/20 shadow-2xl shrink-0 transition-transform duration-500 ease-out group-hover:scale-[1.03]">
                            <FilmPoster
                              title={featuredFilm.title}
                              director={featuredFilm.director}
                              year={featuredFilm.releaseYear}
                              genre={featuredFilm.genre}
                              language={featuredFilm.language}
                              posterUrl={featuredFilm.posterUrl}
                              palette={featuredFilm.posterPalette}
                              className="w-full h-full"
                            />
                          </div>

                          <div className="flex-1 space-y-2 text-center sm:text-left">
                            <p className="text-xs font-mono text-amber-400">
                              Official Poster · {featuredFilm.releaseYear}
                            </p>
                            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-white">
                              {featuredFilm.title}
                            </h2>
                            <p className="text-xs sm:text-sm text-zinc-300">
                              Click to open full film details, read community reviews, or add your rating.
                            </p>
                          </div>
                        </div>
                      </button>
                    </div>
                  </section>
                )}

                {/* Language Filter + Genre + Search */}
                <section className="space-y-6">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-white/[0.08] pb-5">
                    <div
                      className="flex items-center gap-1 p-1 rounded-xl bg-[#131720] border border-white/[0.07] overflow-x-auto"
                      role="tablist"
                      aria-label="Filter films by language"
                    >
                      {LANGUAGE_FILTERS.map((language) => {
                        const active = selectedLanguage === language;
                        return (
                          <button
                            key={language}
                            type="button"
                            role="tab"
                            aria-selected={active}
                            onClick={() => setSelectedLanguage(language)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                              active
                                ? 'bg-amber-500 text-zinc-950 font-semibold'
                                : 'text-zinc-400 hover:text-white'
                            }`}
                          >
                            {language}
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                      <select
                        value={selectedGenre}
                        onChange={(e) => setSelectedGenre(e.target.value)}
                        aria-label="Filter by genre"
                        className="rounded-lg border border-white/10 bg-[#131720] px-3 py-2 text-xs text-zinc-200 focus:outline-none focus:ring-2 focus:ring-amber-400"
                      >
                        {GENRE_FILTERS.map((g) => (
                          <option key={g} value={g}>
                            Genre: {g}
                          </option>
                        ))}
                      </select>

                      <div className="relative">
                        <Search className="h-4 w-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="search"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder="Search film or director..."
                          aria-label="Search films"
                          className="w-full sm:w-64 rounded-lg border border-white/10 bg-[#131720] pl-9 pr-3 py-2 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-amber-400"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Film Poster Grid */}
                  {filteredMovies.length === 0 ? (
                    <div className="border border-white/[0.08] bg-[#131720] rounded-xl p-12 text-center space-y-3">
                      <p className="text-sm text-zinc-300">No films matched your filters.</p>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedLanguage('All');
                          setSelectedGenre('All');
                          setSearchQuery('');
                        }}
                        className="text-xs font-medium text-amber-400 hover:text-amber-300"
                      >
                        Reset filters
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
                      {filteredMovies.map((movie) => (
                        <article key={movie.id} className="group flex flex-col space-y-2.5">
                          <button
                            type="button"
                            onClick={() => setSelectedMovieId(movie.id)}
                            className="aspect-[3/4] rounded-xl overflow-hidden border border-white/10 bg-[#131720] block w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                            aria-label={`Review ${movie.title}`}
                          >
                            <FilmPoster
                              title={movie.title}
                              director={movie.director}
                              year={movie.releaseYear}
                              genre={movie.genre}
                              language={movie.language}
                              posterUrl={movie.posterUrl}
                              palette={movie.posterPalette}
                              className="w-full h-full"
                            />
                          </button>

                          <div className="space-y-1">
                            <button
                              type="button"
                              onClick={() => setSelectedMovieId(movie.id)}
                              className="font-display text-lg font-medium text-white group-hover:text-amber-400 transition-colors text-left block w-full truncate"
                            >
                              {movie.title}
                            </button>

                            <div className="flex items-center gap-1.5 text-xs text-zinc-400 font-mono tabular-nums">
                              <span>{movie.releaseYear}</span>
                              <span aria-hidden="true">·</span>
                              <span className="font-sans text-zinc-300 shrink-0">
                                {movie.language || 'English'}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="font-sans truncate">{movie.director}</span>
                            </div>

                            <div className="flex items-center justify-between pt-0.5">
                              <div className="flex items-center gap-2">
                                <StarRatingDisplay rating={movie.averageRating} size="sm" />
                                <span className="font-mono text-xs tabular-nums text-amber-400">
                                  {movie.reviewCount > 0
                                    ? movie.averageRating.toFixed(1)
                                    : '—'}
                                </span>
                              </div>
                              <span className="font-mono text-[11px] tabular-nums text-zinc-500">
                                {movie.reviewCount} rev
                              </span>
                            </div>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </section>
              </>
            )}

            {activeTab === 'reviews' && (
              <ReviewsDiaryView
                reviews={reviewsFeed}
                onOpenMovie={(id) => setSelectedMovieId(id)}
                onLikeReview={handleLikeFeedReview}
              />
            )}
          </>
        )}
      </main>

      <footer className="border-t border-white/[0.08] mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex items-center justify-between text-xs text-zinc-500">
          <span>Reelmark — Film Rating &amp; Review Diary</span>
          <span>Click any film poster to rate &amp; review</span>
        </div>
      </footer>

      {selectedMovieId && (
        <FilmDetailModal
          movieId={selectedMovieId}
          onClose={() => setSelectedMovieId(null)}
          onCatalogUpdated={loadData}
        />
      )}

      {showAddFilm && (
        <AddFilmModal
          onClose={() => setShowAddFilm(false)}
          onFilmCreated={async (newId) => {
            setShowAddFilm(false);
            await loadData();
            setSelectedMovieId(newId);
          }}
        />
      )}
    </div>
  );
}
