'use client';

import * as React from 'react';
import { Moon, Sun } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface ThemeToggleProps {
  className?: string;
}

/**
 * Persistent light/dark theme toggle using the OpenDesign `aia.theme` storage key
 * and `prefers-color-scheme` fallback.
 */
export function ThemeToggle({ className }: ThemeToggleProps) {
  const [isDark, setIsDark] = React.useState(false);

  React.useEffect(() => {
    let savedTheme: string | null = null;
    try {
      savedTheme = localStorage.getItem('aia.theme');
    } catch {
      savedTheme = null;
    }
    const prefersDark =
      typeof window !== 'undefined' &&
      Boolean(window.matchMedia?.('(prefers-color-scheme: dark)').matches);
    const nextDark =
      savedTheme === 'dark'
        ? true
        : savedTheme === 'light'
          ? false
          : prefersDark;

    document.documentElement.classList.toggle('dark', nextDark);
    document.documentElement.setAttribute(
      'data-theme',
      nextDark ? 'dark' : 'light',
    );
    setIsDark(nextDark);
  }, []);

  const handleToggleTheme = () => {
    const nextDark = !isDark;
    document.documentElement.classList.toggle('dark', nextDark);
    document.documentElement.setAttribute(
      'data-theme',
      nextDark ? 'dark' : 'light',
    );
    try {
      localStorage.setItem('aia.theme', nextDark ? 'dark' : 'light');
    } catch {
      // Ignore storage errors in restricted environments
    }
    setIsDark(nextDark);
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
