import { useCallback, useEffect, useState } from 'react';
import { AddGameModal } from './components/AddGameModal';
import { BackupModal } from './components/BackupModal';
import { EditGameModal } from './components/EditGameModal';
import { GameGrid } from './components/GameGrid';
import { Header } from './components/Header';
import { useDailyGames } from './hooks/useDailyGames';
import { useTheme } from './hooks/useTheme';
import type { DailyGame } from './types/game';

export default function App() {
  const {
    games,
    todayKey,
    completedSet,
    completedCount,
    totalCount,
    nextUnplayedGame,
    launchGame,
    launchNextUnplayed,
    toggleCompleted,
    addGame,
    updateGame,
    deleteGame,
    reorderGames,
    resetToday,
    importGames,
    restoreStarterGames,
  } = useDailyGames();

  const { isDark, toggleTheme } = useTheme();

  const [isEditMode, setIsEditMode] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showBackupModal, setShowBackupModal] = useState(false);
  const [editingGame, setEditingGame] = useState<DailyGame | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const notify = useCallback((message: string) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(id);
  }, [toast]);

  const handleAddGame = (game: DailyGame) => {
    addGame(game);
    notify(`Added ${game.name}`);
  };

  const handleUpdateGame = (id: string, patch: Partial<Omit<DailyGame, 'id'>>) => {
    updateGame(id, patch);
    notify(`Saved ${patch.name ?? 'changes'}`);
  };

  const handleDeleteGame = (game: DailyGame) => {
    deleteGame(game.id);
    notify(`Removed ${game.name}`);
  };

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 transition-colors dark:bg-zinc-950 dark:text-zinc-100">
      <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-10">
        <Header
          todayKey={todayKey}
          completedCount={completedCount}
          totalCount={totalCount}
          nextUnplayedGame={nextUnplayedGame}
          isEditMode={isEditMode}
          isDark={isDark}
          onPlayNext={launchNextUnplayed}
          onOpenAdd={() => setShowAddModal(true)}
          onToggleEditMode={() => setIsEditMode((prev) => !prev)}
          onOpenBackup={() => setShowBackupModal(true)}
          onToggleTheme={toggleTheme}
        />

        <GameGrid
          games={games}
          completedSet={completedSet}
          isEditMode={isEditMode}
          onLaunch={launchGame}
          onToggleCompleted={toggleCompleted}
          onEdit={(game) => setEditingGame(game)}
          onDelete={handleDeleteGame}
          onReorder={reorderGames}
          onOpenAdd={() => setShowAddModal(true)}
        />

        <footer className="mt-12 text-center text-xs text-stone-400 dark:text-zinc-600">
          Progress resets automatically at local midnight &middot; Saved locally in your browser
        </footer>
      </main>

      {showAddModal && (
        <AddGameModal
          existingGames={games}
          onAdd={handleAddGame}
          onClose={() => setShowAddModal(false)}
        />
      )}

      {editingGame && (
        <EditGameModal
          game={editingGame}
          onSave={handleUpdateGame}
          onClose={() => setEditingGame(null)}
        />
      )}

      {showBackupModal && (
        <BackupModal
          games={games}
          completedCount={completedCount}
          onImport={importGames}
          onResetToday={resetToday}
          onRestoreStarter={restoreStarterGames}
          onNotify={notify}
          onClose={() => setShowBackupModal(false)}
        />
      )}

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="animate-toast fixed right-5 bottom-5 z-50 rounded-xl bg-stone-900 px-4 py-2.5 text-sm font-medium text-white shadow-lg dark:bg-zinc-100 dark:text-zinc-900"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
