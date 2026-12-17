import React from 'react';
import type { RatingBucket } from '../types/cinema';

interface RatingHistogramProps {
  distribution: RatingBucket[];
  averageRating: number;
  reviewCount: number;
}

export function RatingHistogram({
  distribution,
  averageRating,
  reviewCount,
}: RatingHistogramProps) {
  const maxCount = Math.max(1, ...distribution.map((b) => b.count));

  return (
    <div className="border border-white/[0.08] bg-[#131720] rounded-xl p-4">
      <div className="flex items-baseline justify-between mb-3">
        <span className="text-xs font-medium text-zinc-400">Rating Distribution</span>
        <div className="flex items-baseline gap-1.5">
          <span className="font-mono text-lg font-semibold tabular-nums text-amber-400">
            {reviewCount > 0 ? averageRating.toFixed(1) : '—'}
          </span>
          <span className="font-mono text-xs tabular-nums text-zinc-500">
            / 5.0 ({reviewCount} {reviewCount === 1 ? 'rating' : 'ratings'})
          </span>
        </div>
      </div>

      <div className="flex items-end gap-1.5 h-16 pt-2" role="img" aria-label="Star rating distribution bars">
        {distribution.map((bucket) => {
          const heightPct = bucket.count > 0 ? Math.max(16, (bucket.count / maxCount) * 100) : 8;
          return (
            <div
              key={bucket.stars}
              title={`${bucket.stars.toFixed(1)} stars: ${bucket.count} ${bucket.count === 1 ? 'review' : 'reviews'}`}
              className="flex-1 flex flex-col items-center justify-end h-full group"
            >
              <div
                style={{ height: `${heightPct}%` }}
                className={`w-full rounded-t-sm transition-colors duration-150 ${
                  bucket.count > 0
                    ? 'bg-amber-500/80 group-hover:bg-amber-400'
                    : 'bg-white/[0.07]'
                }`}
              />
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-between mt-1.5 text-[11px] font-mono tabular-nums text-zinc-500">
        <span>0.5★</span>
        <span>2.5★</span>
        <span>5.0★</span>
      </div>
    </div>
  );
}
