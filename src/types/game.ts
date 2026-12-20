export type GameCategory =
  | 'Trivia'
  | 'Puzzle'
  | 'Word'
  | 'Geography'
  | 'Logic'
  | 'Gaming'
  | 'Other';

export const GAME_CATEGORIES: GameCategory[] = [
  'Trivia',
  'Puzzle',
  'Word',
  'Geography',
  'Logic',
  'Gaming',
  'Other',
];

export const ACCENT_SWATCHES: string[] = [
  '#E0A83E', // Gold
  '#48D678', // Pixel Green
  '#3b82f6', // Blue
  '#8b5cf6', // Violet
  '#ef4444', // Red
  '#ec4899', // Pink
  '#06b6d4', // Cyan
  '#f97316', // Orange
  '#6366f1', // Indigo
  '#64748b', // Slate
];

export interface DailyGame {
  id: string;
  name: string;
  url: string;
  accentColor: string;
  icon?: string;
  category?: GameCategory;
  note?: string;
}

export interface DailyProgress {
  date: string; // Local YYYY-MM-DD
  completedIds: string[];
}

export interface BackupPayload {
  version: 1;
  exportedAt: string;
  games: DailyGame[];
}
