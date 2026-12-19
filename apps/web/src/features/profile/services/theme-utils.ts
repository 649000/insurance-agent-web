import type { ThemePreference } from '@insurance-agent/shared';

export const THEME_STORAGE_KEY = 'aia.theme';

/**
 * Reads the persisted theme preference from localStorage.
 * Compatible with existing 'light' / 'dark' values plus 'system'.
 */
export function readStoredThemePreference(): ThemePreference | null {
  try {
    const raw = localStorage.getItem(THEME_STORAGE_KEY);
    if (raw === 'dark') return 'DARK';
    if (raw === 'light') return 'LIGHT';
    if (raw === 'system') return 'SYSTEM';
    return null;
  } catch {
    return null;
  }
}

/**
 * Writes the theme preference to localStorage for fast flash-free initial paint.
 */
export function writeStoredThemePreference(preference: ThemePreference): void {
  try {
    const value =
      preference === 'DARK'
        ? 'dark'
        : preference === 'LIGHT'
          ? 'light'
          : 'system';
    localStorage.setItem(THEME_STORAGE_KEY, value);
  } catch {
    // Ignore storage errors in restricted environments
  }
}

/**
 * Resolves a ThemePreference into a boolean dark-mode state.
 */
export function resolveIsDark(preference: ThemePreference): boolean {
  if (preference === 'DARK') return true;
  if (preference === 'LIGHT') return false;
  if (typeof window === 'undefined') return false;
  return Boolean(window.matchMedia?.('(prefers-color-scheme: dark)').matches);
}

/**
 * Applies the resolved light/dark theme classes and attribute to `<html>`.
 */
export function applyThemeToDocument(preference: ThemePreference): boolean {
  const isDark = resolveIsDark(preference);
  if (typeof document !== 'undefined') {
    document.documentElement.classList.toggle('dark', isDark);
    document.documentElement.setAttribute(
      'data-theme',
      isDark ? 'dark' : 'light',
    );
  }
  return isDark;
}
