import React, { useId, useState } from 'react';

interface StarDisplayProps {
  rating: number;
  size?: 'sm' | 'md' | 'lg';
}

const SIZE_MAP = {
  sm: 14,
  md: 17,
  lg: 22,
};

const STAR_PATH =
  'M12 2.25l2.92 5.92 6.53.95-4.72 4.6 1.11 6.5L12 17.15l-5.84 3.07 1.11-6.5-4.72-4.6 6.53-.95L12 2.25z';

export function StarRatingDisplay({ rating, size = 'sm' }: StarDisplayProps) {
  const px = SIZE_MAP[size];
  const uid = useId();

  return (
    <div
      className="inline-flex items-center gap-0.5 shrink-0"
      aria-label={`${rating.toFixed(1)} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((index) => {
        const fill = Math.max(0, Math.min(1, rating - (index - 1)));
        const clipId = `${uid}-star-${index}`;

        return (
          <svg
            key={index}
            width={px}
            height={px}
            viewBox="0 0 24 24"
            className="shrink-0"
            aria-hidden="true"
          >
            <defs>
              <clipPath id={clipId}>
                <rect x="0" y="0" width={24 * fill} height="24" />
              </clipPath>
            </defs>
            <path d={STAR_PATH} fill="#252A36" />
            {fill > 0 && (
              <path d={STAR_PATH} fill="#F59E0B" clipPath={`url(#${clipId})`} />
            )}
          </svg>
        );
      })}
    </div>
  );
}

interface StarRatingInputProps {
  value: number;
  onChange: (value: number) => void;
}

export function StarRatingInput({ value, onChange }: StarRatingInputProps) {
  const [hoverValue, setHoverValue] = useState<number | null>(null);
  const uid = useId();
  const displayValue = hoverValue ?? value;

  return (
    <div className="flex items-center gap-3">
      <div
        className="inline-flex items-center gap-1"
        onMouseLeave={() => setHoverValue(null)}
        role="radiogroup"
        aria-label="Star rating"
      >
        {[1, 2, 3, 4, 5].map((starNum) => {
          const halfVal = starNum - 0.5;
          const fullVal = starNum;
          const fill = Math.max(0, Math.min(1, displayValue - (starNum - 1)));
          const clipId = `${uid}-input-${starNum}`;

          return (
            <div key={starNum} className="relative w-7 h-7 cursor-pointer">
              <svg
                width={28}
                height={28}
                viewBox="0 0 24 24"
                className="pointer-events-none transition-transform duration-150"
                aria-hidden="true"
              >
                <defs>
                  <clipPath id={clipId}>
                    <rect x="0" y="0" width={24 * fill} height="24" />
                  </clipPath>
                </defs>
                <path d={STAR_PATH} fill="#252A36" />
                {fill > 0 && (
                  <path d={STAR_PATH} fill="#F59E0B" clipPath={`url(#${clipId})`} />
                )}
              </svg>

              {/* Left half button (0.5 increment) */}
              <button
                type="button"
                aria-label={`Rate ${halfVal} stars`}
                onMouseEnter={() => setHoverValue(halfVal)}
                onClick={() => onChange(halfVal)}
                className="absolute inset-y-0 left-0 w-1/2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded-l"
              />
              {/* Right half button (1.0 increment) */}
              <button
                type="button"
                aria-label={`Rate ${fullVal} stars`}
                onMouseEnter={() => setHoverValue(fullVal)}
                onClick={() => onChange(fullVal)}
                className="absolute inset-y-0 right-0 w-1/2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded-r"
              />
            </div>
          );
        })}
      </div>
      <span className="font-mono text-sm tabular-nums text-amber-400 font-medium">
        {displayValue.toFixed(1)} / 5.0
      </span>
    </div>
  );
}
