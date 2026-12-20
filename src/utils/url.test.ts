import { describe, expect, it } from 'vitest';
import { getFaviconUrl, getHostnameLabel, normalizeGameUrl } from './url';

describe('url utilities', () => {
  it('auto-prepends https:// when scheme is omitted', () => {
    expect(normalizeGameUrl('travle.earth')).toBe('https://travle.earth/');
    expect(normalizeGameUrl('  nytimes.com/games/wordle  ')).toBe(
      'https://nytimes.com/games/wordle',
    );
  });

  it('rejects unsafe or malformed URLs', () => {
    expect(normalizeGameUrl('')).toBeNull();
    expect(normalizeGameUrl('javascript:alert(1)')).toBeNull();
    expect(normalizeGameUrl('data:text/html,hi')).toBeNull();
    expect(normalizeGameUrl('not-a-domain')).toBeNull();
  });

  it('strips www. for hostname labels and generates favicon URLs', () => {
    expect(getHostnameLabel('https://www.nytimes.com/games/wordle')).toBe('nytimes.com');
    expect(getFaviconUrl('https://travle.earth/')).toBe(
      'https://www.google.com/s2/favicons?domain=travle.earth&sz=128',
    );
  });
});
