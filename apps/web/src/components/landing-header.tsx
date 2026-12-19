'use client';

import * as React from 'react';
import Link from 'next/link';
import { ArrowRight, Moon, Sun } from 'lucide-react';
import { useAuth } from '@/features/auth/hooks/auth-context';

const NAV_LINKS = [
  { href: '#sample', label: 'Sample Answer' },
  { href: '#reads', label: 'What It Reads' },
  { href: '#independent', label: 'Nothing to Sell' },
  { href: '#questions', label: 'Questions' },
];

/**
 * Public landing page header with brand identity, section navigation,
 * persistent light/dark theme toggle, and auth-aware Sign In / Open the App action.
 */
export function LandingHeader() {
  const { user, loading } = useAuth();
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
    <header className="border-b border-border bg-surface">
      <div className="mx-auto flex min-h-[68px] max-w-[1160px] items-center justify-between gap-2.5 px-4 sm:min-h-[72px] sm:px-6 lg:min-h-[76px]">
        <a
          href="#main"
          aria-label="Artificial Insurance Agent — top"
          className="inline-flex min-h-11 shrink-0 items-center gap-2.5 text-text no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary rounded-sm"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logos/agent-icon-light.svg"
            alt=""
            width={30}
            height={30}
            className="block h-[30px] w-[30px] shrink-0 dark:hidden"
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logos/agent-icon-dark.svg"
            alt=""
            width={30}
            height={30}
            className="hidden h-[30px] w-[30px] shrink-0 dark:block"
          />
          <span className="flex flex-col gap-0.5 text-sm font-semibold leading-[1.15] tracking-tight text-text">
            Artificial
            <span className="text-sm font-semibold leading-[1.2] tracking-normal text-text-muted">
              Insurance Agent
            </span>
          </span>
        </a>

        <nav
          aria-label="On this page"
          className="ml-6 hidden items-center gap-1 lg:flex"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="inline-flex min-h-11 items-center rounded-lg px-3 py-2 text-sm font-semibold text-text no-underline transition-colors duration-150 hover:bg-primary-subtle hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-1 lg:ml-0">
          <button
            type="button"
            onClick={handleToggleTheme}
            aria-pressed={isDark}
            aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-transparent text-text transition-colors duration-150 hover:bg-primary-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            {isDark ? (
              <Sun className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Moon className="h-5 w-5" aria-hidden="true" />
            )}
          </button>

          {loading ? (
            <div
              className="h-11 w-[84px] shrink-0 animate-pulse rounded-lg bg-primary-subtle"
              aria-hidden="true"
            />
          ) : user ? (
            <Link
              href="/dashboard"
              aria-label="Open the App"
              className="group inline-flex min-h-11 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-border-strong bg-surface-raised px-3.5 py-2 text-sm font-semibold text-text no-underline transition-colors duration-150 hover:border-primary hover:bg-primary-subtle hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary max-[389px]:min-w-11 max-[389px]:px-2.5"
            >
              <span className="max-[389px]:hidden">Open the App</span>
              <ArrowRight
                className="h-4 w-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          ) : (
            <Link
              href="/login"
              className="inline-flex min-h-11 shrink-0 items-center justify-center whitespace-nowrap rounded-lg border border-border-strong bg-surface-raised px-3.5 py-2 text-sm font-semibold text-text no-underline transition-colors duration-150 hover:border-primary hover:bg-primary-subtle hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              Sign In
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
