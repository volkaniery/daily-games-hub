import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  rectSortingStrategy,
  SortableContext,
  sortableKeyboardCoordinates,
} from '@dnd-kit/sortable';
import { GripVertical, Plus, Sparkles } from 'lucide-react';
import type { DailyGame } from '../types/game';
import { GameCard } from './GameCard';

interface GameGridProps {
  games: DailyGame[];
  completedSet: Set<string>;
  isEditMode: boolean;
  onLaunch: (game: DailyGame) => void;
  onToggleCompleted: (id: string) => void;
  onEdit: (game: DailyGame) => void;
  onDelete: (game: DailyGame) => void;
  onReorder: (activeId: string, overId: string) => void;
  onOpenAdd: () => void;
}

export function GameGrid({
  games,
  completedSet,
  isEditMode,
  onLaunch,
  onToggleCompleted,
  onEdit,
  onDelete,
  onReorder,
  onOpenAdd,
}: GameGridProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 5 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      onReorder(String(active.id), String(over.id));
    }
  };

  if (games.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-stone-300 bg-white/70 px-6 py-16 text-center dark:border-zinc-800 dark:bg-zinc-900/50">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
          <Sparkles className="h-7 w-7" />
        </div>
        <h2 className="text-lg font-bold text-stone-900 dark:text-zinc-100">
          No games on your board yet
        </h2>
        <p className="mt-1.5 max-w-sm text-sm text-stone-500 dark:text-zinc-400">
          Add any daily game URL or restore your 3 built-in games to start playing.
        </p>
        <button
          type="button"
          onClick={onOpenAdd}
          className="mt-6 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-500 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400"
        >
          <Plus className="h-4 w-4" />
          <span>Add Game</span>
        </button>
      </div>
    );
  }

  return (
    <section aria-label="Daily games">
      {isEditMode && (
        <div className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/80 px-3.5 py-2.5 text-xs font-medium text-emerald-800 dark:border-emerald-900/70 dark:bg-emerald-950/40 dark:text-emerald-300">
          <GripVertical className="h-4 w-4 shrink-0" />
          <span>
            Drag cards by their handle to reorder, or edit and remove games. Click <strong>Done</strong> when finished.
          </span>
        </div>
      )}

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={games.map((g) => g.id)} strategy={rectSortingStrategy}>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {games.map((game) => (
              <GameCard
                key={game.id}
                game={game}
                isCompleted={completedSet.has(game.id)}
                isEditMode={isEditMode}
                onLaunch={onLaunch}
                onToggleCompleted={onToggleCompleted}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>
    </section>
  );
}
