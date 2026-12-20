import {
  Check,
  CheckCircle2,
  Download,
  Moon,
  Pencil,
  Play,
  Plus,
  Sun,
} from 'lucide-react';
import type { DailyGame } from '../types/game';
import { formatDisplayDate } from '../utils/date';

interface HeaderProps {
  todayKey: string;
  completedCount: number;
  totalCount: number;
  nextUnplayedGame: DailyGame | null;
  isEditMode: boolean;
  isDark: boolean;
  onPlayNext: () => void;
  onOpenAdd: () => void;
  onToggleEditMode: () => void;
  onOpenBackup: () => void;
  onToggleTheme: () => void;
}

export function Header({
  todayKey,
  completedCount,
  totalCount,
  nextUnplayedGame,
  isEditMode,
  isDark,
  onPlayNext,
  onOpenAdd,
  onToggleEditMode,
  onOpenBackup,
  onToggleTheme,
}: HeaderProps) {
  // Parse YYYY-MM-DD in local time so display date updates cleanly on midnight rollover
  const [y, m, d] = todayKey.split('-').map(Number);
  const displayDate = formatDisplayDate(new Date(y, (m || 1) - 1, d || 1));

  const pct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  const allDone = totalCount > 0 && completedCount === totalCount;

  return (
    <header className="mb-7 space-y-5">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-500 text-white shadow-sm shadow-emerald-500/25">
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" aria-hidden="true">
              <rect x="3" y="3" width="7.5" height="7.5" rx="2" fill="currentColor" />
              <rect x="13.5" y="3" width="7.5" height="7.5" rx="2" fill="currentColor" fillOpacity="0.65" />
              <rect x="3" y="13.5" width="7.5" height="7.5" rx="2" fill="currentColor" fillOpacity="0.65" />
              <path
                d="M14.2 17.5l2.2 2.2 4.4-4.8"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-stone-900 sm:text-2xl dark:text-zinc-50">
              Daily Games
            </h1>
            <p className="text-sm font-medium text-stone-500 dark:text-zinc-400">
              {displayDate}
            </p>
          </div>
        </div>

        {/* Action Toolbar */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenAdd}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-stone-900 px-3.5 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-stone-800 active:scale-[0.98] dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
          >
            <Plus className="h-4 w-4" />
            <span>Add Game</span>
          </button>

          <button
            type="button"
            onClick={onToggleEditMode}
            aria-pressed={isEditMode}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-2 text-sm font-semibold transition active:scale-[0.98] ${
              isEditMode
                ? 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:border-emerald-500/70 dark:bg-emerald-500/15 dark:text-emerald-300'
                : 'border-stone-200 bg-white text-stone-700 hover:bg-stone-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800'
            }`}
            title={isEditMode ? 'Finish editing' : 'Edit or reorder games'}
          >
            {isEditMode ? (
              <>
                <Check className="h-4 w-4" />
                <span>Done</span>
              </>
            ) : (
              <>
                <Pencil className="h-4 w-4" />
                <span className="hidden sm:inline">Edit</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenBackup}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-stone-200 bg-white text-stone-600 transition hover:bg-stone-100 hover:text-stone-900 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
            title="Backup, import & reset"
            aria-label="Backup, import and reset"
          >
            <Download className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-stone-200 bg-white text-stone-600 transition hover:bg-stone-100 hover:text-stone-900 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
            title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Daily Progress + Play Next Bar */}
      {totalCount > 0 && (
        <div
          className={`flex flex-col gap-4 rounded-2xl border p-4 shadow-2xs transition-colors sm:flex-row sm:items-center sm:justify-between ${
            allDone
              ? 'border-emerald-200 bg-emerald-50/70 dark:border-emerald-900/70 dark:bg-emerald-950/30'
              : 'border-stone-200/90 bg-white dark:border-zinc-800/90 dark:bg-zinc-900/90'
          }`}
        >
          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex items-center justify-between gap-2 text-sm">
              <span className="flex items-center gap-1.5 font-semibold text-stone-800 dark:text-zinc-100">
                {allDone ? (
                  <>
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                    <span>All {totalCount} games done today!</span>
                  </>
                ) : (
                  <span>
                    {completedCount} / {totalCount} done today
                  </span>
                )}
              </span>
              <span className="text-xs font-semibold tabular-nums text-stone-400 dark:text-zinc-500">
                {pct}%
              </span>
            </div>
            <div
              className="h-2 w-full overflow-hidden rounded-full bg-stone-100 dark:bg-zinc-800"
              role="progressbar"
              aria-valuenow={completedCount}
              aria-valuemin={0}
              aria-valuemax={totalCount}
              aria-label="Daily games progress"
            >
              <div
                className={`h-full rounded-full transition-all duration-300 ease-out ${
                  allDone ? 'bg-emerald-500' : 'bg-emerald-500'
                }`}
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>

          {nextUnplayedGame && !isEditMode && (
            <button
              type="button"
              onClick={onPlayNext}
              className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs shadow-emerald-600/20 transition hover:bg-emerald-500 active:scale-[0.98] dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>Play Next</span>
              <span className="max-w-[120px] truncate rounded-md bg-white/20 px-1.5 py-0.5 text-xs font-medium dark:bg-zinc-950/15">
                {nextUnplayedGame.name}
              </span>
            </button>
          )}
        </div>
      )}
    </header>
  );
}
