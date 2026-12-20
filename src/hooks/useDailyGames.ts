import { useCallback, useEffect, useMemo, useState } from 'react';
import { arrayMove } from '@dnd-kit/sortable';
import { getStarterGames } from '../data/catalog';
import type { DailyGame, DailyProgress } from '../types/game';
import { getLocalDateKey, msUntilNextLocalMidnight } from '../utils/date';
import {
  loadDailyProgress,
  loadGames,
  mergeGames,
  saveDailyProgress,
  saveGames,
} from '../utils/storage';

export function useDailyGames() {
  const [games, setGames] = useState<DailyGame[]>(() => loadGames());
  const [todayKey, setTodayKey] = useState<string>(() => getLocalDateKey());
  const [progress, setProgress] = useState<DailyProgress>(() =>
    loadDailyProgress(getLocalDateKey()),
  );

  // Persist games whenever updated
  useEffect(() => {
    saveGames(games);
  }, [games]);

  // Persist progress whenever updated
  useEffect(() => {
    saveDailyProgress(progress);
  }, [progress]);

  // Check for local midnight rollover (via timer + visibility/focus wakeups)
  const checkDateRollover = useCallback(() => {
    const currentKey = getLocalDateKey();
    setTodayKey((prevKey) => {
      if (prevKey !== currentKey) {
        setProgress({ date: currentKey, completedIds: [] });
        return currentKey;
      }
      return prevKey;
    });
  }, []);

  useEffect(() => {
    let timeoutId: number | undefined;

    const scheduleNextMidnight = () => {
      const delay = msUntilNextLocalMidnight();
      timeoutId = window.setTimeout(() => {
        checkDateRollover();
        scheduleNextMidnight();
      }, delay);
    };

    scheduleNextMidnight();

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        checkDateRollover();
      }
    };

    window.addEventListener('focus', checkDateRollover);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      if (timeoutId !== undefined) window.clearTimeout(timeoutId);
      window.removeEventListener('focus', checkDateRollover);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [checkDateRollover]);

  const completedSet = useMemo(() => {
    if (progress.date !== todayKey) return new Set<string>();
    const validIds = new Set(games.map((g) => g.id));
    return new Set(progress.completedIds.filter((id) => validIds.has(id)));
  }, [progress, todayKey, games]);

  const completedCount = completedSet.size;
  const totalCount = games.length;

  const nextUnplayedGame = useMemo(
    () => games.find((g) => !completedSet.has(g.id)) ?? null,
    [games, completedSet],
  );

  const markCompleted = useCallback(
    (id: string) => {
      const currentKey = getLocalDateKey();
      setTodayKey(currentKey);
      setProgress((prev) => {
        const baseIds = prev.date === currentKey ? prev.completedIds : [];
        if (baseIds.includes(id)) return prev.date === currentKey ? prev : { date: currentKey, completedIds: baseIds };
        return { date: currentKey, completedIds: [...baseIds, id] };
      });
    },
    [],
  );

  const toggleCompleted = useCallback((id: string) => {
    const currentKey = getLocalDateKey();
    setTodayKey(currentKey);
    setProgress((prev) => {
      const baseIds = prev.date === currentKey ? prev.completedIds : [];
      const exists = baseIds.includes(id);
      const nextIds = exists ? baseIds.filter((item) => item !== id) : [...baseIds, id];
      return { date: currentKey, completedIds: nextIds };
    });
  }, []);

  const launchGame = useCallback(
    (game: DailyGame) => {
      window.open(game.url, '_blank', 'noopener,noreferrer');
      markCompleted(game.id);
    },
    [markCompleted],
  );

  const launchNextUnplayed = useCallback(() => {
    if (!nextUnplayedGame) return null;
    launchGame(nextUnplayedGame);
    return nextUnplayedGame;
  }, [nextUnplayedGame, launchGame]);

  const addGame = useCallback((game: DailyGame) => {
    setGames((prev) => {
      let uniqueId = game.id;
      const ids = new Set(prev.map((g) => g.id));
      let suffix = 2;
      while (ids.has(uniqueId)) {
        uniqueId = `${game.id}-${suffix++}`;
      }
      return [...prev, { ...game, id: uniqueId }];
    });
  }, []);

  const updateGame = useCallback((id: string, patch: Partial<Omit<DailyGame, 'id'>>) => {
    setGames((prev) => prev.map((g) => (g.id === id ? { ...g, ...patch } : g)));
  }, []);

  const deleteGame = useCallback((id: string) => {
    setGames((prev) => prev.filter((g) => g.id !== id));
    setProgress((prev) => ({
      ...prev,
      completedIds: prev.completedIds.filter((cid) => cid !== id),
    }));
  }, []);

  const reorderGames = useCallback((activeId: string, overId: string) => {
    if (activeId === overId) return;
    setGames((prev) => {
      const oldIndex = prev.findIndex((g) => g.id === activeId);
      const newIndex = prev.findIndex((g) => g.id === overId);
      if (oldIndex === -1 || newIndex === -1) return prev;
      return arrayMove(prev, oldIndex, newIndex);
    });
  }, []);

  const resetToday = useCallback(() => {
    const currentKey = getLocalDateKey();
    setTodayKey(currentKey);
    setProgress({ date: currentKey, completedIds: [] });
  }, []);

  const importGames = useCallback((incoming: DailyGame[], mode: 'merge' | 'replace') => {
    setGames((prev) => (mode === 'replace' ? incoming : mergeGames(prev, incoming)));
  }, []);

  const restoreStarterGames = useCallback(() => {
    setGames(getStarterGames());
    setProgress({ date: getLocalDateKey(), completedIds: [] });
  }, []);

  return {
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
  };
}
