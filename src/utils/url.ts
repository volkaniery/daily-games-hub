/**
 * Normalizes a user-entered URL, auto-prepending https:// when missing,
 * and ensures only safe http/https URLs with a valid hostname are accepted.
 */
export function normalizeGameUrl(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  // Reject explicit non-http(s) schemes like javascript:, data:, mailto:, etc.
  const hasScheme = /^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(trimmed);
  const candidate = hasScheme ? trimmed : `https://${trimmed}`;

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }
    // Require a dot in hostname unless localhost
    if (!parsed.hostname || (!parsed.hostname.includes('.') && parsed.hostname !== 'localhost')) {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

/**
 * Extracts a clean display hostname (without leading www.) from a URL.
 */
export function getHostnameLabel(url: string): string {
  try {
    const parsed = new URL(url);
    return parsed.hostname.replace(/^www\./i, '');
  } catch {
    return url;
  }
}

/**
 * Builds a high-DPI favicon URL via Google's public favicon service.
 * Returns null if the URL cannot be parsed.
 */
export function getFaviconUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(parsed.hostname)}&sz=128`;
  } catch {
    return null;
  }
}
