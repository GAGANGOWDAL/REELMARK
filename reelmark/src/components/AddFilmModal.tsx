import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Image as ImageIcon, Loader2, Sparkles, Upload, X } from 'lucide-react';
import {
  autofillFilmWithAi,
  createMovie,
  findPosterWithAi,
} from '../api/cinemaApi';
import { readPosterFileAsDataUrl } from '../utils/imageUpload';
import { StarRatingInput } from './StarRating';

interface AddFilmModalProps {
  onClose: () => void;
  onFilmCreated: (movieId: string) => Promise<void>;
}

const GENRES = ['Drama', 'Sci-Fi', 'Thriller', 'Noir', 'Mystery', 'Romance', 'Action'];
const LANGUAGES = ['English', 'Kannada', 'Hindi', 'Malayalam', 'Tamil'];

export function AddFilmModal({ onClose, onFilmCreated }: AddFilmModalProps) {
  const [title, setTitle] = useState('');
  const [director, setDirector] = useState('');
  const [releaseYear, setReleaseYear] = useState(2025);
  const [runtimeMinutes, setRuntimeMinutes] = useState(120);
  const [genre, setGenre] = useState('Drama');
  const [language, setLanguage] = useState('English');
  const [synopsis, setSynopsis] = useState('');
  const [posterUrl, setPosterUrl] = useState('');

  const [autoAiEnabled, setAutoAiEnabled] = useState(true);
  const [autofillLoading, setAutofillLoading] = useState(false);
  const [autofillNote, setAutofillNote] = useState('');
  const [posterLoading, setPosterLoading] = useState(false);
  const [posterError, setPosterError] = useState('');

  const [authorName, setAuthorName] = useState('');
  const [rating, setRating] = useState(4.0);
  const [comment, setComment] = useState('');
  const [containsSpoilers, setContainsSpoilers] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Track latest title & last autofilled title so we never loop or clobber active typing
  const latestTitleRef = useRef('');
  const lastFilledRef = useRef('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    latestTitleRef.current = title;
  }, [title]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const runAutofill = useCallback(async (queryText: string, force = false) => {
    const trimmed = queryText.trim();
    if (trimmed.length < 3) return;
    if (!force && trimmed.toLowerCase() === lastFilledRef.current.toLowerCase()) {
      return;
    }

    setAutofillLoading(true);
    setAutofillNote('Recognizing movie & fetching poster...');

    try {
      const data = await autofillFilmWithAi(trimmed);

      // Only apply if the user hasn't typed something different while waiting (unless forced)
      if (!force && latestTitleRef.current.trim() !== trimmed) {
        return;
      }

      lastFilledRef.current = data.title;
      setTitle(data.title);
      if (data.director) {
        setDirector(data.director);
      }
      setReleaseYear(data.releaseYear);
      setRuntimeMinutes(data.runtimeMinutes);

      if (GENRES.includes(data.genre)) {
        setGenre(data.genre);
      }
      if (LANGUAGES.includes(data.language)) {
        setLanguage(data.language);
      }
      if (data.synopsis) {
        setSynopsis(data.synopsis);
      }
      if (data.posterUrl) {
        setPosterUrl(data.posterUrl);
      }

      setAutofillNote(
        `Matched "${data.title}" (${data.releaseYear}) · Dir. ${data.director}`
      );
    } catch (err) {
      setAutofillNote((err as Error).message || 'Could not autofill film.');
    } finally {
      setAutofillLoading(false);
    }
  }, []);

  // Debounced auto-recognition when typing in the Film Title input (only when Auto AI is ON)
  useEffect(() => {
    if (!autoAiEnabled) return;
    const trimmed = title.trim();
    if (trimmed.length < 4) return;
    if (trimmed.toLowerCase() === lastFilledRef.current.toLowerCase()) return;

    const timer = window.setTimeout(() => {
      runAutofill(trimmed, false);
    }, 850);

    return () => window.clearTimeout(timer);
  }, [title, autoAiEnabled, runAutofill]);

  async function handleBrowsePoster(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setPosterError('');
    setPosterLoading(true);
    try {
      const dataUrl = await readPosterFileAsDataUrl(file);
      setPosterUrl(dataUrl);
      setAutofillNote(`Uploaded poster image "${file.name}".`);
    } catch (err) {
      setPosterError((err as Error).message || 'Could not load image file.');
    } finally {
      setPosterLoading(false);
    }
  }

  async function handleFindPosterOnly() {
    if (!title.trim()) {
      setError('Enter the film title first so AI can look up its poster.');
      return;
    }
    setError('');
    setPosterError('');
    setPosterLoading(true);
    try {
      const found = await findPosterWithAi({
        title: title.trim(),
        director: director.trim() || undefined,
        releaseYear,
        language,
      });
      setPosterUrl(found.posterUrl);
      setAutofillNote(`Found poster via ${found.sourceTitle}`);
    } catch (err) {
      setPosterError(
        (err as Error).message ||
          'Poster not found online. Use Browse Image or paste an image URL below.'
      );
    } finally {
      setPosterLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    if (!title.trim() || !director.trim()) {
      setError('Film title and director are required.');
      return;
    }

    if (comment.trim() && !authorName.trim()) {
      setError('Please enter your name for the review.');
      return;
    }

    setSubmitting(true);
    try {
      const created = await createMovie({
        title: title.trim(),
        director: director.trim(),
        releaseYear,
        runtimeMinutes,
        genre,
        language,
        synopsis: synopsis.trim(),
        posterUrl: posterUrl.trim() || undefined,
        posterPalette: 'amber',
        initialReview: comment.trim()
          ? {
              authorName: authorName.trim(),
              rating,
              comment: comment.trim(),
              containsSpoilers,
            }
          : undefined,
      });

      await onFilmCreated(created.movie.id);
    } catch (err) {
      setError((err as Error).message || 'Failed to log film.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Log a film"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-xl max-h-[92vh] overflow-y-auto rounded-2xl border border-white/10 bg-[#0E1117] p-6 sm:p-7 text-zinc-100 shadow-2xl">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-white/[0.08]">
          <div>
            <h2 className="font-display text-2xl font-semibold text-white">
              Log a Film
            </h2>
            <p className="text-xs text-zinc-400 mt-1">
              {autoAiEnabled
                ? 'Auto AI Autofill is ON — type any movie name (even misspelled) to fill details.'
                : 'Auto AI Autofill is OFF — enter film details manually or click AI Autofill anytime.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close log film dialog"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-[#151A24] text-zinc-300 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 pt-5">
          {/* Smart AI Title Input + Auto AI On/Off Toggle */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="film-title" className="block text-xs text-zinc-400">
                Film Title
              </label>

              <div className="flex items-center gap-3">
                {autofillLoading && (
                  <span className="inline-flex items-center gap-1.5 text-[11px] text-amber-400">
                    <Loader2 className="h-3 w-3 animate-spin" />
                    <span>Matching movie...</span>
                  </span>
                )}

                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-zinc-400">Auto AI Autofill</span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={autoAiEnabled}
                    aria-label="Toggle automatic AI autofill"
                    onClick={() => {
                      const next = !autoAiEnabled;
                      setAutoAiEnabled(next);
                      setAutofillNote(
                        next ? 'Auto AI Autofill turned ON.' : 'Auto AI Autofill turned OFF.'
                      );
                    }}
                    className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-amber-400 ${
                      autoAiEnabled ? 'bg-amber-500' : 'bg-zinc-700'
                    }`}
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 transform rounded-full bg-zinc-950 transition-transform ${
                        autoAiEnabled ? 'translate-x-4.5' : 'translate-x-1'
                      }`}
                    />
                  </button>
                  <span
                    className={`text-[11px] font-mono ${
                      autoAiEnabled ? 'text-amber-400' : 'text-zinc-500'
                    }`}
                  >
                    {autoAiEnabled ? 'ON' : 'OFF'}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex gap-2">
              <input
                id="film-title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={
                  autoAiEnabled
                    ? 'Type e.g. oppen heimer, kantara, inter stelar...'
                    : 'Enter film title...'
                }
                className="flex-1 rounded-lg border border-white/10 bg-[#131720] px-3 py-2 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
              <button
                type="button"
                onClick={() => runAutofill(title, true)}
                disabled={autofillLoading || title.trim().length < 2}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-amber-500/15 border border-amber-500/30 hover:bg-amber-500/25 text-xs font-medium text-amber-300 transition-colors disabled:opacity-50 whitespace-nowrap shrink-0"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>AI Autofill</span>
              </button>
            </div>

            {autofillNote && (
              <p className="text-[11px] text-emerald-400">{autofillNote}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="film-director" className="block text-xs text-zinc-400">
                Director
              </label>
              <input
                id="film-director"
                type="text"
                required
                value={director}
                onChange={(e) => setDirector(e.target.value)}
                placeholder="Auto-filled by AI or type manually"
                className="w-full rounded-lg border border-white/10 bg-[#131720] px-3 py-2 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label htmlFor="film-year" className="block text-xs text-zinc-400">
                  Year
                </label>
                <input
                  id="film-year"
                  type="number"
                  min={1895}
                  max={2030}
                  value={releaseYear}
                  onChange={(e) => setReleaseYear(Number(e.target.value))}
                  className="w-full rounded-lg border border-white/10 bg-[#131720] px-3 py-2 text-sm font-mono text-white focus:outline-none focus:ring-2 focus:ring-amber-400"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="film-runtime" className="block text-xs text-zinc-400">
                  Minutes
                </label>
                <input
                  id="film-runtime"
                  type="number"
                  min={30}
                  max={480}
                  value={runtimeMinutes}
                  onChange={(e) => setRuntimeMinutes(Number(e.target.value))}
                  className="w-full rounded-lg border border-white/10 bg-[#131720] px-3 py-2 text-sm font-mono text-white focus:outline-none focus:ring-2 focus:ring-amber-400"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="film-language" className="block text-xs text-zinc-400">
                Language
              </label>
              <select
                id="film-language"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full rounded-lg border border-white/10 bg-[#131720] px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-amber-400"
              >
                {LANGUAGES.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="film-genre" className="block text-xs text-zinc-400">
                Genre
              </label>
              <select
                id="film-genre"
                value={genre}
                onChange={(e) => setGenre(e.target.value)}
                className="w-full rounded-lg border border-white/10 bg-[#131720] px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-amber-400"
              >
                {GENRES.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Movie Poster: AI Lookup, Browse Device Image, or Paste URL */}
          <div className="rounded-xl border border-white/[0.08] bg-[#131720] p-3.5 space-y-3">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleBrowsePoster}
              className="hidden"
              aria-label="Browse poster image file"
            />

            <div className="flex items-start gap-4">
              {posterUrl ? (
                <img
                  src={posterUrl}
                  alt="Selected movie poster preview"
                  referrerPolicy="no-referrer"
                  className="h-24 w-16 rounded-lg object-cover border border-white/10 shrink-0"
                />
              ) : (
                <div className="h-24 w-16 rounded-lg border border-white/10 bg-[#0B0D11] flex items-center justify-center text-zinc-500 shrink-0">
                  <ImageIcon className="h-5 w-5" />
                </div>
              )}

              <div className="flex-1 min-w-0 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-medium text-zinc-200">
                    Movie Poster
                  </span>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={posterLoading}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/15 border border-amber-500/30 hover:bg-amber-500/25 text-xs font-medium text-amber-300 transition-colors disabled:opacity-60 whitespace-nowrap"
                    >
                      <Upload className="h-3.5 w-3.5" />
                      <span>Browse Image</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleFindPosterOnly}
                      disabled={posterLoading}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-medium text-zinc-200 transition-colors disabled:opacity-60 whitespace-nowrap"
                    >
                      {posterLoading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                      <span>{posterLoading ? 'Searching...' : 'AI Find Poster'}</span>
                    </button>

                    {posterUrl && (
                      <button
                        type="button"
                        onClick={() => setPosterUrl('')}
                        className="px-2.5 py-1.5 rounded-lg text-xs text-zinc-400 hover:text-rose-400 hover:bg-white/5 transition-colors"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </div>

                <input
                  type="url"
                  value={posterUrl.startsWith('data:') ? '' : posterUrl}
                  onChange={(e) => {
                    setPosterError('');
                    setPosterUrl(e.target.value);
                  }}
                  placeholder={
                    posterUrl.startsWith('data:')
                      ? 'Uploaded image attached (click Remove to clear)'
                      : 'Or paste poster image URL (https://...)'
                  }
                  aria-label="Poster image URL"
                  className="w-full rounded-lg border border-white/10 bg-[#0B0D11] px-2.5 py-1.5 text-xs text-zinc-200 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-amber-400"
                />

                {posterError && (
                  <p className="text-[11px] text-rose-400">{posterError}</p>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="film-synopsis" className="block text-xs text-zinc-400">
              Synopsis (auto-filled or edit)
            </label>
            <textarea
              id="film-synopsis"
              rows={2}
              value={synopsis}
              onChange={(e) => setSynopsis(e.target.value)}
              placeholder="Short premise..."
              className="w-full rounded-lg border border-white/10 bg-[#131720] px-3 py-2 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
          </div>

          <div className="border-t border-white/[0.08] pt-4 space-y-3">
            <p className="text-xs font-medium text-zinc-300">
              Your Rating &amp; Review (optional)
            </p>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <StarRatingInput value={rating} onChange={setRating} />
              <input
                type="text"
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="Your name"
                className="rounded-lg border border-white/10 bg-[#131720] px-3 py-1.5 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
            </div>

            <textarea
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Write your review..."
              className="w-full rounded-lg border border-white/10 bg-[#131720] px-3 py-2 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-amber-400"
            />

            <label className="flex items-center gap-2 text-xs text-zinc-300 cursor-pointer">
              <input
                type="checkbox"
                checked={containsSpoilers}
                onChange={(e) => setContainsSpoilers(e.target.checked)}
                className="h-4 w-4 accent-amber-500"
              />
              <span>Contains spoilers</span>
            </label>
          </div>

          {error && <p className="text-xs text-rose-400">{error}</p>}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-sm text-zinc-300 hover:bg-white/5 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-zinc-950 font-semibold text-sm transition-colors disabled:opacity-60"
            >
              {submitting ? 'Saving...' : 'Save Film'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
