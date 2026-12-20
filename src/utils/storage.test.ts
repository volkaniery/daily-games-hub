import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { DailyGame } from '../types/game';
import {
  exportBackup,
  loadDailyProgress,
  loadGames,
  mergeGames,
  parseBackup,
  PROGRESS_STORAGE_KEY,
  saveDailyProgress,
  saveGames,
} from './storage';

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.has(key) ? store.get(key)! : null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, String(value));
    },
  };
}

describe('storage utilities', () => {
  beforeEach(() => {
    vi.stubGlobal('localStorage', createMemoryStorage());
  });

  it('loads the 3 personal games when storage is empty', () => {
    const games = loadGames();
    expect(games).toHaveLength(3);
    expect(games.map((g) => g.id)).toEqual(['all-in', 'the-sweet-spot', 'pinch']);
    expect(games.map((g) => g.name)).toEqual(['All-In', 'The Sweet Spot', 'Pinch']);
  });

  it('persists and reloads custom games cleanly', () => {
    const custom: DailyGame[] = [
      { id: 'test-1', name: 'Test Game', url: 'https://example.com/', accentColor: '#10b981' },
    ];
    saveGames(custom);
    expect(loadGames()).toEqual(custom);
  });

  it('automatically resets daily progress when stored date is from a previous day', () => {
    saveDailyProgress({ date: '2026-12-19', completedIds: ['all-in', 'the-sweet-spot'] });
    const todayProgress = loadDailyProgress('2026-12-20');
    expect(todayProgress).toEqual({ date: '2026-12-20', completedIds: [] });

    // Same day retains progress
    saveDailyProgress({ date: '2026-12-20', completedIds: ['all-in'] });
    expect(loadDailyProgress('2026-12-20')).toEqual({
      date: '2026-12-20',
      completedIds: ['all-in'],
    });
  });

  it('handles corrupted localStorage gracefully', () => {
    localStorage.setItem(PROGRESS_STORAGE_KEY, '{broken json');
    expect(loadDailyProgress('2026-12-20')).toEqual({ date: '2026-12-20', completedIds: [] });
  });

  it('exports, parses, validates, and merges backups without duplicating URLs', () => {
    const listA: DailyGame[] = [
      { id: 'all-in', name: 'All-In', url: 'https://playallin.vercel.app/', accentColor: '#E0A83E' },
    ];
    const json = exportBackup(listA);
    const parsed = parseBackup(json);
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.games).toHaveLength(1);
      expect(parsed.games[0].name).toBe('All-In');
    }

    const bad = parseBackup('{"notGames": []}');
    expect(bad.ok).toBe(false);

    const listB: DailyGame[] = [
      { id: 'dup', name: 'All-In Copy', url: 'https://playallin.vercel.app/', accentColor: '#3b82f6' },
      { id: 'the-sweet-spot', name: 'The Sweet Spot', url: 'https://the-sweet-spot-seven.vercel.app/', accentColor: '#3b82f6' },
    ];
    const merged = mergeGames(listA, listB);
    expect(merged).toHaveLength(2);
    expect(merged.map((g) => g.name)).toEqual(['All-In', 'The Sweet Spot']);
  });
});
