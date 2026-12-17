import React, { useEffect, useState } from 'react';

interface FilmPosterProps {
  title: string;
  director: string;
  year: number;
  genre: string;
  language?: string;
  posterUrl?: string;
  palette?: string;
  className?: string;
}

const PALETTES: Record<string, { bg: string; accent: string; ring: string }> = {
  amber: {
    bg: 'from-[#2A1D12] via-[#151821] to-[#0D1017]',
    accent: '#F59E0B',
    ring: 'rgba(245, 158, 11, 0.25)',
  },
  crimson: {
    bg: 'from-[#2B1219] via-[#16151E] to-[#0D1017]',
    accent: '#F43F5E',
    ring: 'rgba(244, 63, 94, 0.24)',
  },
  teal: {
    bg: 'from-[#102528] via-[#131922] to-[#0D1017]',
    accent: '#2DD4BF',
    ring: 'rgba(45, 212, 191, 0.24)',
  },
  emerald: {
    bg: 'from-[#10261D] via-[#131921] to-[#0D1017]',
    accent: '#10B981',
    ring: 'rgba(16, 185, 129, 0.24)',
  },
  indigo: {
    bg: 'from-[#161D36] via-[#141722] to-[#0D1017]',
    accent: '#818CF8',
    ring: 'rgba(129, 140, 248, 0.26)',
  },
  slate: {
    bg: 'from-[#222834] via-[#151821] to-[#0D1017]',
    accent: '#CBD5E1',
    ring: 'rgba(203, 213, 225, 0.22)',
  },
};

export function FilmPoster({
  title,
  director,
  year,
  genre,
  language,
  posterUrl,
  palette = 'amber',
  className = '',
}: FilmPosterProps) {
  const [imgError, setImgError] = useState(false);
  const style = PALETTES[palette] || PALETTES.amber;

  useEffect(() => {
    setImgError(false);
  }, [posterUrl]);

  if (posterUrl && !imgError) {
    return (
      <div className={`relative overflow-hidden bg-[#131720] ${className}`}>
        <img
          src={posterUrl}
          alt={`${title} (${year}) film poster`}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  // Bespoke Criterion-style typographic poster artwork for catalog editions without raster art
  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br ${style.bg} p-5 flex flex-col justify-between select-none ${className}`}
    >
      {/* Subtle geometric aperture motif */}
      <svg
        viewBox="0 0 200 260"
        className="absolute inset-0 w-full h-full opacity-35 pointer-events-none"
        aria-hidden="true"
      >
        <circle
          cx="100"
          cy="115"
          r="64"
          fill="none"
          stroke={style.accent}
          strokeWidth="0.9"
          strokeDasharray="3 4"
        />
        <circle cx="100" cy="115" r="42" fill="none" stroke={style.ring} strokeWidth="1" />
        <line x1="20" y1="115" x2="180" y2="115" stroke={style.ring} strokeWidth="0.7" />
        <line x1="100" y1="24" x2="100" y2="206" stroke={style.ring} strokeWidth="0.7" />
      </svg>

      <div className="relative z-10 flex items-center justify-between text-[11px] font-mono tracking-wider text-zinc-400">
        <span>{year}</span>
        <span>{genre}</span>
      </div>

      <div className="relative z-10 my-auto py-4">
        <h4 className="font-display text-xl sm:text-2xl font-semibold leading-tight text-zinc-100 text-balance">
          {title}
        </h4>
      </div>

      <div className="relative z-10 border-t border-white/10 pt-2.5 flex items-center justify-between gap-2 text-[11px] text-zinc-400">
        <span className="truncate">{director}</span>
        <span className="font-mono text-[10px] text-zinc-500 shrink-0">
          {language || 'Film'}
        </span>
      </div>
    </div>
  );
}
