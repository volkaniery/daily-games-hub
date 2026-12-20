import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Save, X } from 'lucide-react';
import {
  ACCENT_SWATCHES,
  GAME_CATEGORIES,
  type DailyGame,
  type GameCategory,
} from '../types/game';
import { getHostnameLabel, normalizeGameUrl } from '../utils/url';
import { GameAvatar } from './GameAvatar';

interface EditGameModalProps {
  game: DailyGame;
  onSave: (id: string, patch: Partial<Omit<DailyGame, 'id'>>) => void;
  onClose: () => void;
}

export function EditGameModal({ game, onSave, onClose }: EditGameModalProps) {
  const [name, setName] = useState(game.name);
  const [url, setUrl] = useState(game.url);
  const [note, setNote] = useState(game.note ?? '');
  const [category, setCategory] = useState<GameCategory>(game.category ?? 'Other');
  const [accentColor, setAccentColor] = useState(game.accentColor);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const previewUrl = useMemo(() => normalizeGameUrl(url), [url]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const normalized = normalizeGameUrl(url);
    if (!normalized) {
      setError('Please enter a valid website URL.');
      return;
    }
    const cleanName = name.trim();
    if (!cleanName) {
      setError('Please enter a game name.');
      return;
    }
    onSave(game.id, {
      name: cleanName,
      url: normalized,
      note: note.trim() || undefined,
      category,
      accentColor,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-game-title"
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-2xl dark:border-zinc-800 dark:bg-zinc-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-stone-100 px-6 py-4 dark:border-zinc-800">
          <h2 id="edit-game-title" className="text-lg font-bold text-stone-900 dark:text-zinc-50">
            Edit Game
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl text-stone-400 transition hover:bg-stone-100 hover:text-stone-700 dark:text-zinc-500 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 px-6 py-5">
          <div className="flex items-center gap-3 rounded-2xl border border-stone-200/80 bg-stone-50/80 p-3.5 dark:border-zinc-800 dark:bg-zinc-950/60">
            <GameAvatar
              name={name || 'G'}
              url={previewUrl || ''}
              icon={game.icon}
              accentColor={accentColor}
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-stone-900 dark:text-zinc-100">
                {name.trim() || 'Game Name'}
              </p>
              <p className="truncate text-xs text-stone-500 dark:text-zinc-400">
                {previewUrl ? getHostnameLabel(previewUrl) : 'Invalid URL'}
              </p>
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:border-red-900/70 dark:bg-red-950/50 dark:text-red-300">
              {error}
            </div>
          )}

          <div>
            <label
              htmlFor="edit-game-name"
              className="mb-1.5 block text-xs font-semibold text-stone-700 dark:text-zinc-300"
            >
              Game Name
            </label>
            <input
              id="edit-game-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError(null);
              }}
              className="w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm text-stone-900 focus:border-emerald-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
              required
            />
          </div>

          <div>
            <label
              htmlFor="edit-game-url"
              className="mb-1.5 block text-xs font-semibold text-stone-700 dark:text-zinc-300"
            >
              Game URL
            </label>
            <input
              id="edit-game-url"
              type="text"
              value={url}
              onChange={(e) => {
                setUrl(e.target.value);
                setError(null);
              }}
              className="w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm text-stone-900 focus:border-emerald-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
              required
            />
          </div>

          <div>
            <label
              htmlFor="edit-game-note"
              className="mb-1.5 block text-xs font-semibold text-stone-700 dark:text-zinc-300"
            >
              Short Description
            </label>
            <input
              id="edit-game-note"
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              maxLength={140}
              className="w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm text-stone-900 focus:border-emerald-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
            />
          </div>

          <div>
            <label
              htmlFor="edit-game-category"
              className="mb-1.5 block text-xs font-semibold text-stone-700 dark:text-zinc-300"
            >
              Category
            </label>
            <select
              id="edit-game-category"
              value={category}
              onChange={(e) => setCategory(e.target.value as GameCategory)}
              className="w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm text-stone-900 focus:border-emerald-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
            >
              {GAME_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <span className="mb-2 block text-xs font-semibold text-stone-700 dark:text-zinc-300">
              Accent Color
            </span>
            <div className="flex flex-wrap gap-2">
              {ACCENT_SWATCHES.map((swatch) => (
                <button
                  key={swatch}
                  type="button"
                  onClick={() => setAccentColor(swatch)}
                  className={`h-7 w-7 cursor-pointer rounded-full transition ${
                    accentColor === swatch
                      ? 'scale-110 ring-2 ring-stone-900 ring-offset-2 dark:ring-white dark:ring-offset-zinc-900'
                      : 'hover:scale-105'
                  }`}
                  style={{ backgroundColor: swatch }}
                  aria-label={`Select accent color ${swatch}`}
                  aria-pressed={accentColor === swatch}
                />
              ))}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-xl border border-stone-200 px-4 py-2 text-sm font-semibold text-stone-600 transition hover:bg-stone-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-500 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400"
            >
              <Save className="h-4 w-4" />
              <span>Save Changes</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
