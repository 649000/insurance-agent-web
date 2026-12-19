'use client';

import * as React from 'react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

interface AuthShellProps {
  children: React.ReactNode;
  wide?: boolean;
}

/**
 * Dedicated mobile-first layout for unauthenticated routes (/login, /signup,
 * /forgot-password) mirroring the calm OpenDesign auth frame without the
 * logged-in sidebar or mobile bottom tab bar.
 */
export function AuthShell({ children, wide = false }: AuthShellProps) {
  return (
    <div className="flex min-h-dvh flex-col bg-surface text-text">
      <header className="mx-auto flex w-full max-w-[1160px] items-center justify-between gap-3 px-4 pt-3 pb-2 sm:px-6">
        <Link
          href="/"
          aria-label="Artificial Insurance Agent — home"
          className="inline-flex min-h-11 items-center gap-2.5 rounded-sm text-sm font-semibold tracking-tight text-text no-underline transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logos/agent-icon-light.svg"
            alt=""
            width={32}
            height={32}
            className="block h-8 w-8 shrink-0 dark:hidden"
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logos/agent-icon-dark.svg"
            alt=""
            width={32}
            height={32}
            className="hidden h-8 w-8 shrink-0 dark:block"
          />
          <span>Artificial Insurance Agent</span>
        </Link>

        <Link
          href="/"
          className="inline-flex min-h-11 items-center rounded-lg px-3 py-2 text-sm font-semibold text-text-muted no-underline transition-colors hover:bg-primary-subtle hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          Back to home
        </Link>
      </header>

      <main
        id="main"
        className={cn(
          'flex flex-1 flex-col items-center justify-center gap-4 px-4 pt-4 pb-10 sm:px-6',
          wide && 'justify-start py-6 sm:justify-center sm:py-10',
        )}
      >
        {children}
      </main>
    </div>
  );
}
