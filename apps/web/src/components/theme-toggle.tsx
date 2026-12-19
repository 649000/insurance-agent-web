'use client';

import * as React from 'react';
import { Moon, Sun } from 'lucide-react';
import { useOptionalProfile } from '@/features/profile/hooks/profile-context';
import {
  applyThemeToDocument,
  readStoredThemePreference,
  writeStoredThemePreference,
} from '@/features/profile/services/theme-utils';
import { cn } from '@/lib/utils';

export interface ThemeToggleProps {
  className?: string;
}

/**
 * Persistent light/dark theme toggle using the OpenDesign `aia.theme` storage key,
 * `prefers-color-scheme` fallback, and per-account database sync when signed in.
 */
export function ThemeToggle({ className }: ThemeToggleProps) {
  const profileContext = useOptionalProfile();
  const [standaloneDark, setStandaloneDark] = React.useState(false);

  React.useEffect(() => {
    if (profileContext) return;
    const stored = readStoredThemePreference() ?? 'SYSTEM';
    setStandaloneDark(applyThemeToDocument(stored));
  }, [profileContext]);

  const isDark = profileContext ? profileContext.isDark : standaloneDark;

  const handleToggleTheme = () => {
    const nextPreference = isDark ? 'LIGHT' : 'DARK';
    if (profileContext) {
      void profileContext.setThemePreference(nextPreference);
      return;
    }

    writeStoredThemePreference(nextPreference);
    setStandaloneDark(applyThemeToDocument(nextPreference));
  };

  return (
    <button
      type="button"
      onClick={handleToggleTheme}
      aria-pressed={isDark}
      aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      className={cn(
        'inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-transparent text-text transition-colors duration-150 hover:bg-primary-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
        className,
      )}
    >
      {isDark ? (
        <Sun className="h-5 w-5" aria-hidden="true" />
      ) : (
        <Moon className="h-5 w-5" aria-hidden="true" />
      )}
    </button>
  );
}
