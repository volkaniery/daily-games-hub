import { describe, expect, it } from 'vitest';
import { getLocalDateKey, msUntilNextLocalMidnight } from './date';

describe('date utilities', () => {
  it('formats local date as YYYY-MM-DD with zero padding', () => {
    const sample = new Date(2026, 0, 5, 23, 59, 0); // Jan 5, 2026 local
    expect(getLocalDateKey(sample)).toBe('2026-01-05');
  });

  it('computes milliseconds remaining until next local midnight', () => {
    const almostMidnight = new Date(2026, 11, 20, 23, 59, 50, 0);
    const ms = msUntilNextLocalMidnight(almostMidnight);
    expect(ms).toBe(10_500);
  });
});
