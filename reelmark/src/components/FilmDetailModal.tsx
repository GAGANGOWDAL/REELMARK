import React, { useEffect, useRef, useState } from 'react';
import {
  Eye,
  Heart,
  Loader2,
  RefreshCw,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  deleteReview,
  fetchMovieDetail,
  generateAiConsensus,
  likeReview,
  refreshMoviePosterWithAi,
  submitReview,
  updateMoviePosterManual,
} from '../api/cinemaApi';
import { readPosterFileAsDataUrl } from '../utils/imageUpload';
import type { MovieWithStats, ReviewRecord } from '../types/cinema';
import { FilmPoster } from './FilmPoster';
import { RatingHistogram } from './RatingHistogram';
import { StarRatingDisplay, StarRatingInput } from './StarRating';

interface FilmDetailModalProps {
  movieId: string;
  onClose: () => void;
  onCatalogUpdated: () => Promise<void>;
}

export function FilmDetailModal({
  movieId,
  onClose,
  onCatalogUpdated,
}: FilmDetailModalProps) {
  const [movie, setMovie] = useState<MovieWithStats | null>(null);
  const [reviews, setReviews] = useState<ReviewRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Review form state
  const [authorName, setAuthorName] = useState('');
  const [rating, setRating] = useState(4.0);
  const [comment, setComment] = useState('');
  const [containsSpoilers, setContainsSpoilers] = useState(false);
  const [watchedDate, setWatchedDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  // AI Consensus & Poster state
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [posterBusy, setPosterBusy] = useState(false);
  const posterFileRef = useRef<HTMLInputElement | null>(null);

  // Track revealed spoiler reviews
  const [revealedSpoilers, setRevealedSpoilers] = useState<Record<string, boolean>>({});

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    fetchMovieDetail(movieId)
      .then((data) => {
        if (!active) return;
        setMovie(data.movie);
        setReviews(data.reviews);
      })
      .catch((err) => {
        if (!active) return;
        setError((err as Error).message || 'Unable to load film details.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [movieId]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  async function handleReviewSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError('');

    if (!authorName.trim()) {
      setFormError('Please enter your name.');
      return;
    }
    if (comment.trim().length < 5) {
      setFormError('Write at least a few words about the film.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await submitReview(movieId, {
        authorName: authorName.trim(),
        rating,
        comment: comment.trim(),
        containsSpoilers,
        watchedDate,
      });
      setMovie(res.detail.movie);
      setReviews(res.detail.reviews);
      setComment('');
      setContainsSpoilers(false);
      await onCatalogUpdated();
    } catch (err) {
      setFormError((err as Error).message || 'Could not publish review.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleGenerateConsensus() {
    setAiLoading(true);
    setAiError('');
    try {
      const res = await generateAiConsensus(movieId);
      setMovie(res.movie);
      await onCatalogUpdated();
    } catch (err) {
      setAiError((err as Error).message || 'Unable to summarize reviews right now.');
    } finally {
      setAiLoading(false);
    }
  }

  async function handleRefreshPoster() {
    if (posterBusy) return;
    setPosterBusy(true);
    setAiError('');
    try {
      const res = await refreshMoviePosterWithAi(movieId);
      setMovie(res.movie);
      await onCatalogUpdated();
    } catch (err) {
      setAiError((err as Error).message || 'Unable to refresh poster.');
    } finally {
      setPosterBusy(false);
    }
  }

  async function handleUploadPosterFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || posterBusy) return;

    setPosterBusy(true);
    setAiError('');
    try {
      const dataUrl = await readPosterFileAsDataUrl(file);
      const res = await updateMoviePosterManual(movieId, dataUrl);
      setMovie(res.movie);
      await onCatalogUpdated();
    } catch (err) {
      setAiError((err as Error).message || 'Unable to upload poster image.');
    } finally {
      setPosterBusy(false);
    }
  }

  async function handleLike(reviewId: string) {
    try {
      const updated = await likeReview(reviewId);
      setReviews((prev) => prev.map((r) => (r.id === reviewId ? updated : r)));
    } catch {
      // Ignore transient like error
    }
  }

  async function handleDelete(reviewId: string) {
    try {
      await deleteReview(reviewId);
      const fresh = await fetchMovieDetail(movieId);
      setMovie(fresh.movie);
      setReviews(fresh.reviews);
      await onCatalogUpdated();
    } catch {
      // Ignore transient delete error
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Film details and reviews"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-5xl max-h-[92vh] overflow-y-auto rounded-2xl border border-white/10 bg-[#0E1117] text-zinc-100 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close film modal"
          className="sticky top-4 float-right mr-4 mt-4 z-20 inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-[#151A24] text-zinc-300 hover:bg-[#1E2533] hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
        >
          <X className="h-5 w-5" />
        </button>

        {loading && (
          <div className="flex items-center justify-center py-28 gap-3 text-zinc-400">
            <Loader2 className="h-5 w-5 animate-spin text-amber-400" />
            <span className="text-sm">Loading film...</span>
          </div>
        )}

        {error && !loading && (
          <div className="p-10 text-center">
            <p className="text-rose-400 text-sm mb-4">{error}</p>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium rounded-lg bg-white/10 hover:bg-white/15 text-white"
            >
              Close
            </button>
          </div>
        )}

        {movie && !loading && (
          <div className="p-6 sm:p-8 lg:p-10 space-y-8">
            {/* Top Film Overview */}
            <div className="grid grid-cols-1 md:grid-cols-[220px_1fr] gap-8 items-start">
              <div className="space-y-3">
                <div className="aspect-[3/4] rounded-xl overflow-hidden border border-white/10">
                  <FilmPoster
                    title={movie.title}
                    director={movie.director}
                    year={movie.releaseYear}
                    genre={movie.genre}
                    language={movie.language}
                    posterUrl={movie.posterUrl}
                    palette={movie.posterPalette}
                    className="h-full w-full"
                  />
                </div>
                <input
                  ref={posterFileRef}
                  type="file"
                  accept="image/*"
                  onChange={handleUploadPosterFile}
                  className="hidden"
                  aria-label="Upload poster image"
                />
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={handleRefreshPoster}
                    disabled={posterBusy}
                    className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg border border-white/10 bg-[#131720] hover:bg-[#191E2A] text-xs font-medium text-zinc-300 transition-colors disabled:opacity-60"
                  >
                    {posterBusy ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-amber-400" />
                    ) : (
                      <RefreshCw className="h-3.5 w-3.5 text-amber-400" />
                    )}
                    <span>{posterBusy ? 'Busy...' : 'AI Poster'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => posterFileRef.current?.click()}
                    disabled={posterBusy}
                    className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg border border-white/10 bg-[#131720] hover:bg-[#191E2A] text-xs font-medium text-zinc-300 transition-colors disabled:opacity-60"
                  >
                    <Upload className="h-3.5 w-3.5 text-amber-400" />
                    <span>Browse</span>
                  </button>
                </div>
              </div>

              <div className="space-y-5 pr-8">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400 font-mono tabular-nums">
                    <span>{movie.releaseYear}</span>
                    <span aria-hidden="true">·</span>
                    <span>{movie.runtimeMinutes} min</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-sans text-zinc-300">{movie.genre}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-sans text-amber-400">{movie.language || 'English'}</span>
                  </div>

                  <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-white text-balance">
                    {movie.title}
                  </h2>

                  <p className="text-sm text-zinc-400">
                    Directed by <span className="text-zinc-200 font-medium">{movie.director}</span>
                  </p>
                </div>

                <p className="text-[15px] leading-relaxed text-zinc-300 max-w-2xl">
                  {movie.synopsis}
                </p>

                <RatingHistogram
                  distribution={movie.ratingDistribution}
                  averageRating={movie.averageRating}
                  reviewCount={movie.reviewCount}
                />
              </div>
            </div>

            {/* AI Review Consensus */}
            <section className="border border-white/[0.08] bg-[#131720] rounded-xl p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="text-sm font-semibold text-white">
                    AI Review Summary
                  </h3>
                  <p className="text-xs text-zinc-400">
                    Generated by Gemini from community reviews
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleGenerateConsensus}
                  disabled={aiLoading}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium bg-amber-500 text-zinc-950 hover:bg-amber-400 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
                >
                  {aiLoading ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <RefreshCw className="h-3.5 w-3.5" />
                  )}
                  <span>
                    {movie.aiConsensus ? 'Refresh AI Summary' : 'Summarize Reviews with AI'}
                  </span>
                </button>
              </div>

              {aiError && (
                <p className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-lg px-3 py-2">
                  {aiError}
                </p>
              )}

              {movie.aiConsensus ? (
                <div className="space-y-3 pt-1">
                  <p className="font-display text-lg text-amber-300 font-medium leading-snug">
                    “{movie.aiConsensus.headline}”
                  </p>
                  <p className="text-sm leading-relaxed text-zinc-300">
                    {movie.aiConsensus.verdict}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-white/[0.06]">
                    <div>
                      <h4 className="text-xs font-medium text-emerald-400 mb-1.5">
                        Highlights
                      </h4>
                      <ul className="space-y-1 text-xs text-zinc-300">
                        {movie.aiConsensus.strengths.map((item, idx) => (
                          <li key={idx}>— {item}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h4 className="text-xs font-medium text-zinc-400 mb-1.5">
                        Reservations
                      </h4>
                      <ul className="space-y-1 text-xs text-zinc-400">
                        {movie.aiConsensus.critiques.map((item, idx) => (
                          <li key={idx}>— {item}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-zinc-400">
                  Click “Summarize Reviews with AI” to generate an instant consensus from the {reviews.length} reviews below.
                </p>
              )}
            </section>

            {/* Rate & Review Form + Reviews List */}
            <div className="grid grid-cols-1 lg:grid-cols-[340px_1fr] gap-8 items-start">
              <form
                onSubmit={handleReviewSubmit}
                className="border border-white/[0.08] bg-[#131720] rounded-xl p-5 space-y-4"
              >
                <h3 className="text-base font-semibold text-white">Rate &amp; Review</h3>

                <div className="space-y-1.5">
                  <label className="block text-xs text-zinc-400">Your Rating</label>
                  <StarRatingInput value={rating} onChange={setRating} />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="reviewer-name" className="block text-xs text-zinc-400">
                    Your Name
                  </label>
                  <input
                    id="reviewer-name"
                    type="text"
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    placeholder="e.g. Ananya Rao"
                    className="w-full rounded-lg border border-white/10 bg-[#0B0D11] px-3 py-2 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-amber-400"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="watched-date" className="block text-xs text-zinc-400">
                    Watched Date
                  </label>
                  <input
                    id="watched-date"
                    type="date"
                    value={watchedDate}
                    onChange={(e) => setWatchedDate(e.target.value)}
                    className="w-full rounded-lg border border-white/10 bg-[#0B0D11] px-3 py-2 text-sm text-white font-mono focus:outline-none focus:ring-2 focus:ring-amber-400"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="review-comment" className="block text-xs text-zinc-400">
                    Your Review
                  </label>
                  <textarea
                    id="review-comment"
                    rows={4}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="What did you think of the film?"
                    className="w-full rounded-lg border border-white/10 bg-[#0B0D11] px-3 py-2 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-amber-400 resize-y"
                  />
                </div>

                <label className="flex items-center gap-2.5 text-xs text-zinc-300 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={containsSpoilers}
                    onChange={(e) => setContainsSpoilers(e.target.checked)}
                    className="h-4 w-4 rounded border-white/20 bg-[#0B0D11] accent-amber-500"
                  />
                  <span>Contains spoilers</span>
                </label>

                {formError && <p className="text-xs text-rose-400">{formError}</p>}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-2.5 px-4 rounded-lg bg-amber-500 hover:bg-amber-400 text-zinc-950 font-semibold text-sm transition-colors disabled:opacity-60"
                >
                  {submitting ? 'Publishing...' : 'Publish Review'}
                </button>
              </form>

              <div className="space-y-4">
                <h3 className="text-base font-semibold text-white">
                  Reviews ({reviews.length})
                </h3>

                {reviews.length === 0 ? (
                  <div className="border border-white/[0.08] bg-[#131720] rounded-xl p-8 text-center text-sm text-zinc-400">
                    No reviews yet. Be the first to review {movie.title}.
                  </div>
                ) : (
                  <div className="divide-y divide-white/[0.07] border border-white/[0.08] bg-[#131720] rounded-xl">
                    {reviews.map((rev) => {
                      const isSpoilerHidden = rev.containsSpoilers && !revealedSpoilers[rev.id];

                      return (
                        <article key={rev.id} className="p-5 space-y-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-3">
                              <span className="text-sm font-semibold text-white">
                                {rev.authorName}
                              </span>
                              <StarRatingDisplay rating={rev.rating} size="sm" />
                              <span className="font-mono text-xs tabular-nums text-amber-400">
                                {rev.rating.toFixed(1)}
                              </span>
                            </div>

                            <div className="flex items-center gap-3 text-xs text-zinc-500 font-mono tabular-nums">
                              <span>{rev.watchedDate}</span>
                              {rev.containsSpoilers && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="font-sans text-rose-400">Spoiler</span>
                                </>
                              )}
                            </div>
                          </div>

                          {isSpoilerHidden ? (
                            <div className="rounded-lg border border-white/[0.07] bg-[#0B0D11] p-3.5 flex items-center justify-between gap-4">
                              <span className="text-xs text-zinc-400">
                                This review contains spoilers.
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  setRevealedSpoilers((prev) => ({
                                    ...prev,
                                    [rev.id]: true,
                                  }))
                                }
                                className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-400 hover:text-amber-300"
                              >
                                <Eye className="h-3.5 w-3.5" />
                                <span>Reveal</span>
                              </button>
                            </div>
                          ) : (
                            <p className="text-sm leading-relaxed text-zinc-300">
                              {rev.comment}
                            </p>
                          )}

                          <div className="flex items-center justify-between pt-1">
                            <button
                              type="button"
                              onClick={() => handleLike(rev.id)}
                              className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-amber-400 transition-colors"
                            >
                              <Heart className="h-3.5 w-3.5" />
                              <span className="font-mono tabular-nums">{rev.likes}</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => handleDelete(rev.id)}
                              aria-label={`Delete review by ${rev.authorName}`}
                              className="inline-flex items-center gap-1 text-xs text-zinc-500 hover:text-rose-400 transition-colors"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              <span>Remove</span>
                            </button>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
