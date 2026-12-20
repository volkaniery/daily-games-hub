import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Check, ExternalLink, GripVertical, Pencil, Trash2 } from 'lucide-react';
import type { DailyGame } from '../types/game';
import { getHostnameLabel } from '../utils/url';
import { GameAvatar } from './GameAvatar';

interface GameCardProps {
  game: DailyGame;
  isCompleted: boolean;
  isEditMode: boolean;
  onLaunch: (game: DailyGame) => void;
  onToggleCompleted: (id: string) => void;
  onEdit: (game: DailyGame) => void;
  onDelete: (game: DailyGame) => void;
}

export function GameCard({
  game,
  isCompleted,
  isEditMode,
  onLaunch,
  onToggleCompleted,
  onEdit,
  onDelete,
}: GameCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: game.id,
    disabled: !isEditMode,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const hostname = getHostnameLabel(game.url);

  if (isEditMode) {
    return (
      <div
        ref={setNodeRef}
        style={style}
        className={`relative flex flex-col justify-between overflow-hidden rounded-2xl border bg-white p-5 shadow-xs transition dark:bg-zinc-900 ${
          isDragging
            ? 'z-20 scale-[1.02] border-emerald-500 shadow-lg ring-2 ring-emerald-500/20 dark:border-emerald-400'
            : 'border-stone-200/90 dark:border-zinc-800'
        }`}
      >
        <div
          className="absolute inset-x-0 top-0 h-1.5"
          style={{ backgroundColor: game.accentColor }}
          aria-hidden="true"
        />

        <div className="flex items-start gap-3">
          <button
            type="button"
            {...attributes}
            {...listeners}
            className="mt-1 flex h-8 w-7 shrink-0 cursor-grab items-center justify-center rounded-lg text-stone-400 transition hover:bg-stone-100 hover:text-stone-700 active:cursor-grabbing dark:text-zinc-500 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
            title="Drag to reorder"
            aria-label={`Drag to reorder ${game.name}`}
          >
            <GripVertical className="h-4 w-4" />
          </button>

          <GameAvatar
            name={game.name}
            url={game.url}
            icon={game.icon}
            accentColor={game.accentColor}
          />

          <div className="min-w-0 flex-1 pt-0.5">
            <h2 className="truncate text-base font-bold text-stone-900 dark:text-zinc-100">
              {game.name}
            </h2>
            <p className="truncate text-xs text-stone-500 dark:text-zinc-400">{hostname}</p>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-end gap-2 border-t border-stone-100 pt-3 dark:border-zinc-800/80">
          <button
            type="button"
            onClick={() => onEdit(game)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-stone-200 px-2.5 py-1.5 text-xs font-semibold text-stone-700 transition hover:bg-stone-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            <Pencil className="h-3.5 w-3.5" />
            <span>Edit</span>
          </button>
          <button
            type="button"
            onClick={() => onDelete(game)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-red-200/80 px-2.5 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-50 dark:border-red-900/60 dark:text-red-400 dark:hover:bg-red-950/50"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Remove</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`group relative flex flex-col overflow-hidden rounded-2xl border transition-all duration-200 ${
        isCompleted
          ? 'border-stone-200/70 bg-stone-100/70 opacity-65 hover:opacity-95 dark:border-zinc-800/70 dark:bg-zinc-900/50'
          : 'border-stone-200/90 bg-white shadow-2xs hover:-translate-y-0.5 hover:border-stone-300 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700'
      }`}
    >
      {/* Top Accent Bar */}
      <div
        className="h-1.5 w-full transition-opacity"
        style={{
          backgroundColor: game.accentColor,
          opacity: isCompleted ? 0.45 : 1,
        }}
        aria-hidden="true"
      />

      {/* Primary Click Target to Launch Game */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => onLaunch(game)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onLaunch(game);
          }
        }}
        className="flex flex-1 cursor-pointer flex-col justify-between p-5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-500"
        aria-label={`Play ${game.name}${isCompleted ? ' (played today)' : ''}`}
      >
        <div>
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3.5">
              <GameAvatar
                name={game.name}
                url={game.url}
                icon={game.icon}
                accentColor={game.accentColor}
              />
              <div className="min-w-0">
                <h2
                  className={`truncate text-lg font-bold tracking-tight transition-colors ${
                    isCompleted
                      ? 'text-stone-600 line-through decoration-stone-400/70 dark:text-zinc-400 dark:decoration-zinc-600'
                      : 'text-stone-900 group-hover:text-emerald-700 dark:text-zinc-50 dark:group-hover:text-emerald-400'
                  }`}
                >
                  {game.name}
                </h2>
                <p className="truncate text-xs font-medium text-stone-400 dark:text-zinc-500">
                  {hostname}
                </p>
              </div>
            </div>

            {/* Manual Played-Today Toggle Button */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleCompleted(game.id);
              }}
              className={`flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full border transition active:scale-90 ${
                isCompleted
                  ? 'border-emerald-500 bg-emerald-500 text-white shadow-xs shadow-emerald-500/20 hover:bg-emerald-600'
                  : 'border-stone-200 bg-stone-50 text-stone-300 hover:border-emerald-400 hover:bg-emerald-50 hover:text-emerald-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-600 dark:hover:border-emerald-500 dark:hover:bg-emerald-500/15 dark:hover:text-emerald-400'
              }`}
              title={isCompleted ? 'Played today — click to mark unplayed' : 'Mark as played today'}
              aria-label={
                isCompleted
                  ? `Mark ${game.name} as unplayed`
                  : `Mark ${game.name} as played today`
              }
              aria-pressed={isCompleted}
            >
              <Check className="h-3.5 w-3.5 stroke-[2.75]" />
            </button>
          </div>

          {game.note && (
            <p className="mt-3.5 text-sm leading-relaxed text-stone-600 dark:text-zinc-400">
              {game.note}
            </p>
          )}
        </div>

        {/* Footer metadata row */}
        <div className="mt-5 flex items-center justify-between gap-2 border-t border-stone-100 pt-3.5 dark:border-zinc-800/80">
          {game.category ? (
            <span className="inline-flex items-center rounded-md bg-stone-100 px-2 py-0.5 text-[11px] font-semibold text-stone-500 dark:bg-zinc-800 dark:text-zinc-400">
              {game.category}
            </span>
          ) : (
            <span />
          )}

          <span className="inline-flex items-center gap-1 text-xs font-semibold text-stone-500 transition-colors group-hover:text-emerald-600 dark:text-zinc-400 dark:group-hover:text-emerald-400">
            <span>{isCompleted ? 'Play again' : 'Play now'}</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>
    </div>
  );
}
