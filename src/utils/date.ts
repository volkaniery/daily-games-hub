/**
 * Returns local calendar date string YYYY-MM-DD (never UTC),
 * so daily progress resets accurately at the user's local midnight.
 */
export function getLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Formats a friendly header date like "Sunday, Dec 20".
 */
export function formatDisplayDate(date: Date = new Date()): string {
  return new Intl.DateTimeFormat(undefined, {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  }).format(date);
}

/**
 * Computes milliseconds until 00:00:00.500 of the next local day,
 * allowing an open tab to automatically roll over at midnight.
 */
export function msUntilNextLocalMidnight(now: Date = new Date()): number {
  const nextMidnight = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + 1,
    0,
    0,
    0,
    500,
  );
  return Math.max(1000, nextMidnight.getTime() - now.getTime());
}
