import React, { useState } from 'react';
import { Eye, Heart } from 'lucide-react';
import type { ReviewFeedItem } from '../types/cinema';
import { FilmPoster } from './FilmPoster';
import { StarRatingDisplay } from './StarRating';

interface ReviewsDiaryViewProps {
  reviews: ReviewFeedItem[];
  onOpenMovie: (movieId: string) => void;
  onLikeReview: (reviewId: string) => Promise<void>;
}

export function ReviewsDiaryView({
  reviews,
  onOpenMovie,
  onLikeReview,
}: ReviewsDiaryViewProps) {
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.08] pb-5">
        <div>
          <h2 className="font-display text-3xl font-semibold text-white">
            Community Film Diary
          </h2>
          <p className="text-sm text-zinc-400 mt-1">
            Recent ratings and field notes logged across the Reelmark catalog
          </p>
        </div>
        <span className="font-mono text-xs tabular-nums text-zinc-400">
          {reviews.length} logged {reviews.length === 1 ? 'entry' : 'entries'}
        </span>
      </div>

      {reviews.length === 0 ? (
        <div className="border border-white/[0.08] bg-[#131720] rounded-xl p-12 text-center text-sm text-zinc-400">
          No reviews have been logged yet. Open any film to publish the first entry.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {reviews.map((item) => {
            const hideSpoiler = item.containsSpoilers && !revealed[item.id];

            return (
              <article
                key={item.id}
                className="border border-white/[0.08] bg-[#131720] rounded-xl p-5 flex gap-5 items-start"
              >
                <button
                  type="button"
                  onClick={() => onOpenMovie(item.movieId)}
                  className="w-20 shrink-0 aspect-[3/4] rounded-lg overflow-hidden border border-white/10 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                >
                  <FilmPoster
                    title={item.movieTitle}
                    director=""
                    year={item.movieYear}
                    genre={item.movieGenre}
                    posterUrl={item.moviePosterUrl}
                    palette={item.moviePosterPalette}
                    className="w-full h-full"
                  />
                </button>

                <div className="flex-1 min-w-0 space-y-2.5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenMovie(item.movieId)}
                      className="font-display text-lg font-semibold text-white hover:text-amber-400 transition-colors text-left truncate"
                    >
                      {item.movieTitle}
                    </button>
                    <span className="font-mono text-xs tabular-nums text-zinc-500">
                      {item.movieYear}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 text-xs text-zinc-400">
                    <span className="text-zinc-200 font-medium">{item.authorName}</span>
                    <span aria-hidden="true">·</span>
                    <StarRatingDisplay rating={item.rating} size="sm" />
                    <span className="font-mono tabular-nums text-amber-400">
                      {item.rating.toFixed(1)}
                    </span>
                  </div>

                  {hideSpoiler ? (
                    <div className="rounded-lg border border-white/[0.07] bg-[#0B0D11] px-3.5 py-2.5 flex items-center justify-between gap-3">
                      <span className="text-xs text-zinc-400">Contains plot spoilers</span>
                      <button
                        type="button"
                        onClick={() =>
                          setRevealed((prev) => ({ ...prev, [item.id]: true }))
                        }
                        className="inline-flex items-center gap-1 text-xs font-medium text-amber-400 hover:text-amber-300 whitespace-nowrap"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>Reveal</span>
                      </button>
                    </div>
                  ) : (
                    <p className="text-sm leading-relaxed text-zinc-300">{item.comment}</p>
                  )}

                  <div className="flex items-center justify-between pt-1 text-xs text-zinc-500">
                    <button
                      type="button"
                      onClick={() => onLikeReview(item.id)}
                      className="inline-flex items-center gap-1.5 text-zinc-400 hover:text-amber-400 transition-colors"
                    >
                      <Heart className="h-3.5 w-3.5" />
                      <span className="font-mono tabular-nums">{item.likes}</span>
                    </button>
                    <span className="font-mono tabular-nums">Watched {item.watchedDate}</span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
