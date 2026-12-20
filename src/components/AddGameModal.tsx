import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Plus, X } from 'lucide-react';
import { MY_GAMES } from '../data/catalog';
import {
  ACCENT_SWATCHES,
  GAME_CATEGORIES,
  type DailyGame,
  type GameCategory,
} from '../types/game';
import { getHostnameLabel, normalizeGameUrl } from '../utils/url';
import { GameAvatar } from './GameAvatar';

interface AddGameModalProps {
  existingGames: DailyGame[];
  onAdd: (game: DailyGame) => void;
  onClose: () => void;
}

function suggestNameFromUrl(url: string): string {
  const host = getHostnameLabel(url);
  const base = host.split('.')[0] ?? '';
  if (!base) return '';
  return base.charAt(0).toUpperCase() + base.slice(1);
}

export function AddGameModal({ existingGames, onAdd, onClose }: AddGameModalProps) {
  const [urlInput, setUrlInput] = useState('');
  const [nameInput, setNameInput] = useState('');
  const [noteInput, setNoteInput] = useState('');
  const [categoryInput, setCategoryInput] = useState<GameCategory>('Trivia');
  const [accentColor, setAccentColor] = useState<string>(ACCENT_SWATCHES[0]);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const missingMyGames = useMemo(() => {
    const existingIds = new Set(existingGames.map((g) => g.id));
    const existingUrls = new Set(existingGames.map((g) => g.url.toLowerCase()));
    return MY_GAMES.filter(
      (g) => !existingIds.has(g.id) && !existingUrls.has(g.url.toLowerCase()),
    );
  }, [existingGames]);

  const previewUrl = useMemo(() => normalizeGameUrl(urlInput), [urlInput]);

  const handleUrlBlur = () => {
    if (!nameInput.trim() && previewUrl) {
      setNameInput(suggestNameFromUrl(previewUrl));
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const normalized = normalizeGameUrl(urlInput);
    if (!normalized) {
      setFormError('Please enter a valid website URL (e.g., https://my-game.vercel.app)');
      return;
    }
    const cleanName = nameInput.trim() || suggestNameFromUrl(normalized);
    if (!cleanName) {
      setFormError('Please enter a name for this game.');
      return;
    }

    const slug = cleanName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    onAdd({
      id: `${slug || 'game'}-${Date.now().toString(36)}`,
      name: cleanName,
      url: normalized,
      accentColor,
      category: categoryInput,
      note: noteInput.trim() || undefined,
    });

    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-game-title"
    >
      <div
        className="flex max-h-[88vh] w-full max-w-lg flex-col overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-2xl dark:border-zinc-800 dark:bg-zinc-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-stone-100 px-6 py-4 dark:border-zinc-800">
          <h2 id="add-game-title" className="text-lg font-bold text-stone-900 dark:text-zinc-50">
            Add Game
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

        <form onSubmit={handleSubmit} className="space-y-4 overflow-y-auto px-6 py-5">
          {/* Quick Re-add for any removed built-in game */}
          {missingMyGames.length > 0 && (
            <div className="space-y-2 rounded-2xl border border-stone-200/80 bg-stone-50/80 p-3.5 dark:border-zinc-800 dark:bg-zinc-950/60">
              <p className="text-xs font-semibold text-stone-600 dark:text-zinc-400">
                Quick-add your games
              </p>
              <div className="flex flex-wrap gap-2">
                {missingMyGames.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onAdd({ ...item })}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3 py-1.5 text-xs font-semibold text-stone-800 transition hover:border-emerald-500 hover:bg-emerald-50 hover:text-emerald-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:border-emerald-500 dark:hover:bg-emerald-500/15 dark:hover:text-emerald-300"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>{item.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Live Preview */}
          <div className="flex items-center gap-3 rounded-2xl border border-stone-200/80 bg-stone-50/80 p-3.5 dark:border-zinc-800 dark:bg-zinc-950/60">
            <GameAvatar name={nameInput || 'G'} url={previewUrl || ''} accentColor={accentColor} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-stone-900 dark:text-zinc-100">
                {nameInput.trim() || 'New Game'}
              </p>
              <p className="truncate text-xs text-stone-500 dark:text-zinc-400">
                {previewUrl ? getHostnameLabel(previewUrl) : 'Paste your game URL below'}
              </p>
            </div>
            <span
              className="h-3 w-3 shrink-0 rounded-full"
              style={{ backgroundColor: accentColor }}
              aria-hidden="true"
            />
          </div>

          {formError && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:border-red-900/70 dark:bg-red-950/50 dark:text-red-300">
              {formError}
            </div>
          )}

          <div>
            <label
              htmlFor="custom-game-url"
              className="mb-1.5 block text-xs font-semibold text-stone-700 dark:text-zinc-300"
            >
              Game URL
            </label>
            <input
              id="custom-game-url"
              type="text"
              value={urlInput}
              onChange={(e) => {
                setUrlInput(e.target.value);
                setFormError(null);
              }}
              onBlur={handleUrlBlur}
              placeholder="https://my-new-game.vercel.app"
              className="w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-emerald-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-500"
              autoFocus
              required
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="custom-game-name"
                className="mb-1.5 block text-xs font-semibold text-stone-700 dark:text-zinc-300"
              >
                Game Name
              </label>
              <input
                id="custom-game-name"
                type="text"
                value={nameInput}
                onChange={(e) => {
                  setNameInput(e.target.value);
                  setFormError(null);
                }}
                placeholder="e.g. Daily Sprint"
                className="w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-emerald-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-500"
                required
              />
            </div>

            <div>
              <label
                htmlFor="custom-game-category"
                className="mb-1.5 block text-xs font-semibold text-stone-700 dark:text-zinc-300"
              >
                Category
              </label>
              <select
                id="custom-game-category"
                value={categoryInput}
                onChange={(e) => setCategoryInput(e.target.value as GameCategory)}
                className="w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm text-stone-900 focus:border-emerald-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
              >
                {GAME_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="custom-game-note"
              className="mb-1.5 block text-xs font-semibold text-stone-700 dark:text-zinc-300"
            >
              Short Description <span className="font-normal text-stone-400">(optional)</span>
            </label>
            <input
              id="custom-game-note"
              type="text"
              value={noteInput}
              onChange={(e) => setNoteInput(e.target.value)}
              placeholder="One-line summary of the game"
              maxLength={140}
              className="w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-emerald-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-500"
            />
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
              <Plus className="h-4 w-4" />
              <span>Add to My Games</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
