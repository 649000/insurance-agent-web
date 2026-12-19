/**
 * Derives up to two uppercase initials for circular avatar fallbacks.
 * - Multi-word names (e.g. "John Doe") return first and last word initials ("JD").
 * - Single-word names (e.g. "Alex") return the first two characters ("AL").
 * - Email addresses use the local part before "@".
 * - Blank or whitespace-only inputs return an empty string.
 */
export function getAvatarInitials(name?: string | null): string {
  const cleaned = (name ?? '').trim();
  if (!cleaned) {
    return '';
  }

  const base = cleaned.includes('@') ? (cleaned.split('@')[0] ?? '') : cleaned;
  const parts = base.trim().split(/[\s._-]+/).filter(Boolean);

  if (parts.length === 0) {
    return '';
  }

  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }

  const first = parts[0].charAt(0);
  const last = parts[parts.length - 1].charAt(0);
  return `${first}${last}`.toUpperCase();
}
