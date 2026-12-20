import { getStarterGames } from '../data/catalog';
import {
  ACCENT_SWATCHES,
  GAME_CATEGORIES,
  type BackupPayload,
  type DailyGame,
  type DailyProgress,
  type GameCategory,
} from '../types/game';
import { getLocalDateKey } from './date';
import { normalizeGameUrl } from './url';

export const GAMES_STORAGE_KEY = 'daily-games:list:v2';
export const PROGRESS_STORAGE_KEY = 'daily-games:progress:v2';
export const THEME_STORAGE_KEY = 'daily-games:theme:v1';

const VALID_CATEGORIES = new Set<string>(GAME_CATEGORIES);

function isValidHexColor(value: unknown): value is string {
  return typeof value === 'string' && /^#[0-9a-fA-F]{6}$/.test(value);
}

function sanitizeGame(raw: unknown, fallbackIndex: number): DailyGame | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;

  const name = typeof obj.name === 'string' ? obj.name.trim() : '';
  const url = typeof obj.url === 'string' ? normalizeGameUrl(obj.url) : null;
  if (!name || !url) return null;

  const id =
    typeof obj.id === 'string' && obj.id.trim().length > 0
      ? obj.id.trim()
      : `game-${Date.now()}-${fallbackIndex}`;

  const accentColor = isValidHexColor(obj.accentColor)
    ? obj.accentColor
    : ACCENT_SWATCHES[fallbackIndex % ACCENT_SWATCHES.length];

  const icon =
    typeof obj.icon === 'string' && obj.icon.startsWith('/')
      ? obj.icon
      : undefined;

  const category: GameCategory | undefined =
    typeof obj.category === 'string' && VALID_CATEGORIES.has(obj.category)
      ? (obj.category as GameCategory)
      : undefined;

  const note =
    typeof obj.note === 'string' && obj.note.trim().length > 0
      ? obj.note.trim().slice(0, 160)
      : undefined;

  return { id, name: name.slice(0, 80), url, accentColor, icon, category, note };
}

export function loadGames(): DailyGame[] {
  try {
    const raw = localStorage.getItem(GAMES_STORAGE_KEY);
    if (raw === null) {
      return getStarterGames();
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return getStarterGames();
    }
    const seen = new Set<string>();
    const sanitized: DailyGame[] = [];
    parsed.forEach((item, idx) => {
      let game = sanitizeGame(item, idx);
      if (game && game.id === 'constraint-squeeze') {
        game = {
          ...game,
          id: 'pinch',
          name: game.name === 'Constraint Squeeze' ? 'Pinch' : game.name,
          icon: '/icons/pinch.svg',
        };
      }
      if (game && !seen.has(game.id)) {
        seen.add(game.id);
        sanitized.push(game);
      }
    });
    return sanitized;
  } catch {
    return getStarterGames();
  }
}

export function saveGames(games: DailyGame[]): void {
  try {
    localStorage.setItem(GAMES_STORAGE_KEY, JSON.stringify(games));
  } catch {
    // Ignore storage quota / private mode failures
  }
}

export function loadDailyProgress(todayKey: string = getLocalDateKey()): DailyProgress {
  try {
    const raw = localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) {
      return { date: todayKey, completedIds: [] };
    }
    const parsed = JSON.parse(raw) as Partial<DailyProgress>;
    if (parsed.date !== todayKey || !Array.isArray(parsed.completedIds)) {
      return { date: todayKey, completedIds: [] };
    }
    const ids = Array.from(
      new Set(
        parsed.completedIds
          .filter((id): id is string => typeof id === 'string')
          .map((id) => (id === 'constraint-squeeze' ? 'pinch' : id)),
      ),
    );
    return { date: todayKey, completedIds: ids };
  } catch {
    return { date: todayKey, completedIds: [] };
  }
}

export function saveDailyProgress(progress: DailyProgress): void {
  try {
    localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota / private mode failures
  }
}

export function exportBackup(games: DailyGame[]): string {
  const payload: BackupPayload = {
    version: 1,
    exportedAt: new Date().toISOString(),
    games,
  };
  return JSON.stringify(payload, null, 2);
}

export type ParseBackupResult =
  | { ok: true; games: DailyGame[] }
  | { ok: false; error: string };

export function parseBackup(raw: string): ParseBackupResult {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: false, error: 'Please paste your backup JSON or choose a file first.' };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    return { ok: false, error: 'Invalid JSON format. Please check the backup text and try again.' };
  }

  let rawGames: unknown;
  if (Array.isArray(parsed)) {
    rawGames = parsed;
  } else if (parsed && typeof parsed === 'object' && Array.isArray((parsed as { games?: unknown }).games)) {
    rawGames = (parsed as { games: unknown[] }).games;
  } else {
    return { ok: false, error: 'Backup JSON must contain a "games" array.' };
  }

  const seenIds = new Set<string>();
  const validGames: DailyGame[] = [];

  (rawGames as unknown[]).forEach((entry, idx) => {
    const game = sanitizeGame(entry, idx);
    if (!game) return;
    let uniqueId = game.id;
    let suffix = 2;
    while (seenIds.has(uniqueId)) {
      uniqueId = `${game.id}-${suffix++}`;
    }
    seenIds.add(uniqueId);
    validGames.push({ ...game, id: uniqueId });
  });

  if (validGames.length === 0) {
    return { ok: false, error: 'No valid games found in that backup.' };
  }

  return { ok: true, games: validGames };
}

export function mergeGames(existing: DailyGame[], incoming: DailyGame[]): DailyGame[] {
  const existingUrls = new Set(existing.map((g) => g.url.toLowerCase()));
  const existingIds = new Set(existing.map((g) => g.id));
  const merged = [...existing];

  for (const item of incoming) {
    if (existingUrls.has(item.url.toLowerCase())) continue;
    let uniqueId = item.id;
    let suffix = 2;
    while (existingIds.has(uniqueId)) {
      uniqueId = `${item.id}-${suffix++}`;
    }
    existingIds.add(uniqueId);
    existingUrls.add(item.url.toLowerCase());
    merged.push({ ...item, id: uniqueId });
  }

  return merged;
}
