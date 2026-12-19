'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { FileText, MessageSquareText, Settings, Users } from 'lucide-react';
import { AuthHeaderControls } from '@/features/auth/components/auth-header-controls';
import { cn } from '@/lib/utils';

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  matchPaths: string[];
}

const NAV_ITEMS: NavItem[] = [
  {
    label: 'Ask',
    href: '/dashboard#ask',
    icon: MessageSquareText,
    matchPaths: ['/dashboard'],
  },
  {
    label: 'Policies',
    href: '/dashboard#policies',
    icon: FileText,
    matchPaths: [],
  },
  {
    label: 'Family',
    href: '/dashboard#family',
    icon: Users,
    matchPaths: [],
  },
  {
    label: 'Settings',
    href: '/settings',
    icon: Settings,
    matchPaths: ['/settings'],
  },
];

const PUBLIC_ROUTES = new Set([
  '/',
  '/login',
  '/signup',
  '/forgot-password',
  '/terms',
  '/privacy',
]);

function normalizePathname(pathname: string): string {
  if (pathname.length > 1 && pathname.endsWith('/')) {
    return pathname.slice(0, -1);
  }
  return pathname;
}

/**
 * Responsive application shell with desktop left sidebar, mobile bottom tab bar,
 * and 960px max content width. Bypassed on public landing, auth, and legal routes.
 */
export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = normalizePathname(usePathname());

  if (PUBLIC_ROUTES.has(pathname)) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen bg-surface text-text">
      <header className="sticky top-0 z-40 w-full border-b border-border bg-surface-raised">
        <div className="mx-auto flex min-h-14 max-w-[1200px] flex-wrap items-center justify-between gap-2 px-4 py-2 sm:px-6">
          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="text-lg font-semibold tracking-tight text-text hover:text-primary"
            >
              Artificial Insurance Agent
            </Link>
            <span className="rounded-sm border border-primary/30 bg-primary-subtle px-2 py-0.5 text-xs font-semibold text-text">
              SG
            </span>
          </div>
          <nav
            aria-label="Account controls"
            className="flex flex-wrap items-center gap-3 text-sm font-semibold"
          >
            <span className="hidden sm:inline text-xs font-semibold text-text-muted">
              PDPA Compliant (No NRIC)
            </span>
            <AuthHeaderControls />
          </nav>
        </div>
      </header>

      <div className="mx-auto flex max-w-[1200px] gap-6 px-4 py-6 sm:px-6 pb-24 lg:pb-10">
        <aside
          aria-label="Primary navigation"
          className="hidden lg:flex w-52 shrink-0 flex-col gap-1"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = item.matchPaths.includes(pathname);
            return (
              <Link
                key={item.label}
                href={item.href}
                className={cn(
                  'flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 text-sm font-semibold transition-colors duration-150',
                  isActive
                    ? 'bg-primary-subtle text-text'
                    : 'text-text-muted hover:bg-surface-raised hover:text-text',
                )}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </aside>

        <main className="min-w-0 flex-1 max-w-[960px]">{children}</main>
      </div>

      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface-raised lg:hidden"
      >
        <div className="grid grid-cols-4">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = item.matchPaths.includes(pathname);
            return (
              <Link
                key={item.label}
                href={item.href}
                className={cn(
                  'flex min-h-14 flex-col items-center justify-center gap-1 px-2 py-1.5 text-xs font-semibold transition-colors duration-150',
                  isActive
                    ? 'bg-primary-subtle text-primary'
                    : 'text-text-muted hover:text-text',
                )}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
