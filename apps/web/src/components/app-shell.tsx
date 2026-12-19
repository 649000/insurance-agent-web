'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  ChevronDown,
  LogIn,
  LogOut,
  Shield,
  User,
} from 'lucide-react';
import { ThemeToggle } from '@/components/theme-toggle';
import { UserAvatar } from '@/components/ui/user-avatar';
import { useAuth } from '@/features/auth/hooks/auth-context';
import { useOptionalProfile } from '@/features/profile/hooks/profile-context';
import { cn } from '@/lib/utils';

interface NavItem {
  label: string;
  href: string;
  matchPaths: string[];
}

const NAV_ITEMS: NavItem[] = [
  {
    label: 'Ask',
    href: '/dashboard',
    matchPaths: ['/dashboard'],
  },
  {
    label: 'Policies',
    href: '/dashboard#policies',
    matchPaths: [],
  },
  {
    label: 'Family',
    href: '/family',
    matchPaths: ['/family'],
  },
  {
    label: 'Settings',
    href: '/settings',
    matchPaths: ['/settings', '/settings/security'],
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
 * Responsive OpenDesign application shell with sticky topbar (brand lockup,
 * horizontal underline navigation, theme toggle, and account menu), fixed
 * 4-tab mobile bottom bar, and 960px max content width. Bypassed on public
 * landing, auth, and legal routes.
 */
export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = normalizePathname(usePathname());
  const router = useRouter();
  const { user, loading, signOut } = useAuth();
  const profileContext = useOptionalProfile();
  const [signingOut, setSigningOut] = React.useState(false);
  const detailsRef = React.useRef<HTMLDetailsElement>(null);

  if (PUBLIC_ROUTES.has(pathname)) {
    return <>{children}</>;
  }

  const savedProfile = profileContext?.profile;
  const displayName =
    savedProfile?.preferredName?.trim() ||
    savedProfile?.fullName?.trim() ||
    user?.displayName?.trim() ||
    user?.email ||
    '';
  const avatarUrl = savedProfile?.avatarUrl ?? user?.photoURL ?? null;

  const closeMenu = () => {
    if (detailsRef.current) {
      detailsRef.current.removeAttribute('open');
    }
  };

  const handleSignOut = async () => {
    closeMenu();
    setSigningOut(true);
    try {
      await signOut();
      router.push('/login');
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface text-text">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-50 focus:inline-flex focus:min-h-11 focus:items-center focus:rounded-lg focus:bg-primary focus:px-4 focus:text-sm focus:font-semibold focus:text-on-primary"
      >
        Skip to content
      </a>

      <header className="sticky top-0 z-40 w-full border-b border-border bg-surface">
        <div className="mx-auto flex min-h-16 max-w-[960px] items-center gap-2 px-4 py-2 sm:gap-5 sm:px-6">
          <Link
            href="/dashboard"
            aria-label="Artificial Insurance Agent — home"
            className="inline-flex min-h-11 shrink-0 items-center gap-2.5 rounded-sm text-text no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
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
            <span className="flex flex-col gap-0.5 text-sm font-semibold leading-[1.15] tracking-tight text-text max-[359px]:hidden">
              Artificial
              <span className="text-sm font-semibold leading-[1.2] tracking-normal text-text-muted">
                Insurance Agent
              </span>
            </span>
          </Link>

          <nav
            aria-label="Primary navigation"
            className="ml-1 hidden items-center gap-0.5 lg:flex"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = item.matchPaths.includes(pathname);
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  aria-current={isActive ? 'page' : undefined}
                  className={cn(
                    'inline-flex min-h-11 items-center border-b-2 px-3 py-2.5 text-sm font-semibold leading-tight transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
                    isActive
                      ? 'border-primary text-primary'
                      : 'border-transparent text-text hover:border-border-strong hover:text-primary',
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="ml-auto flex items-center gap-1">
            <ThemeToggle />

            {loading ? (
              <div
                className="h-9 w-9 animate-pulse rounded-full bg-primary-subtle"
                aria-hidden="true"
              />
            ) : user ? (
              <details ref={detailsRef} className="relative">
                <summary
                  aria-label={`Account menu for ${displayName || 'your account'}`}
                  className="inline-flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-lg px-1.5 py-1 text-text transition-colors duration-150 hover:bg-primary-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary [&::-webkit-details-marker]:hidden"
                >
                  <UserAvatar
                    name={displayName}
                    avatarUrl={avatarUrl}
                    size="sm"
                  />
                  <span className="hidden max-w-[150px] truncate text-sm font-semibold sm:inline">
                    {displayName}
                  </span>
                  <ChevronDown
                    className="hidden h-3.5 w-3.5 text-text-muted sm:inline"
                    aria-hidden="true"
                  />
                </summary>
                <div
                  role="menu"
                  aria-label="Account menu"
                  className="absolute right-0 top-[calc(100%+4px)] z-50 flex min-w-[216px] flex-col gap-0.5 rounded-lg border border-border bg-surface-raised p-1.5 shadow-lg"
                >
                  <div className="px-2.5 pb-1 pt-1.5 text-xs font-semibold uppercase tracking-wide text-text-muted">
                    Settings
                  </div>
                  <Link
                    href="/settings"
                    role="menuitem"
                    onClick={closeMenu}
                    className="flex min-h-11 items-center gap-2.5 rounded-md px-2.5 py-2 text-sm font-semibold text-text transition-colors hover:bg-primary-subtle"
                  >
                    <User
                      className="h-4 w-4 text-text-muted"
                      aria-hidden="true"
                    />
                    <span>Account Profile</span>
                  </Link>
                  <Link
                    href="/settings/security"
                    role="menuitem"
                    onClick={closeMenu}
                    className="flex min-h-11 items-center gap-2.5 rounded-md px-2.5 py-2 text-sm font-semibold text-text transition-colors hover:bg-primary-subtle"
                  >
                    <Shield
                      className="h-4 w-4 text-text-muted"
                      aria-hidden="true"
                    />
                    <span>Sign-in &amp; Security</span>
                  </Link>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleSignOut}
                    disabled={signingOut}
                    className="flex min-h-11 w-full cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-sm font-semibold text-text transition-colors hover:bg-primary-subtle disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    <LogOut
                      className="h-4 w-4 text-text-muted"
                      aria-hidden="true"
                    />
                    <span>{signingOut ? 'Signing out...' : 'Sign Out'}</span>
                  </button>
                </div>
              </details>
            ) : (
              <Link
                href="/login"
                className="inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-border-strong bg-surface-raised px-3.5 py-2 text-sm font-semibold text-text no-underline transition-colors duration-150 hover:border-primary hover:bg-primary-subtle hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <LogIn className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Sign In</span>
              </Link>
            )}
          </div>
        </div>
      </header>

      <main
        id="main"
        tabIndex={-1}
        className="mx-auto w-full max-w-[960px] px-4 pb-24 pt-4 sm:px-6 lg:pb-14 lg:pt-7"
      >
        {children}
      </main>

      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface-raised pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        <div className="grid grid-cols-4 px-1">
          {NAV_ITEMS.map((item) => {
            const isActive = item.matchPaths.includes(pathname);
            return (
              <Link
                key={item.label}
                href={item.href}
                aria-current={isActive ? 'page' : undefined}
                className={cn(
                  'relative flex min-h-14 items-center justify-center px-2 text-sm font-semibold tracking-wide transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-primary',
                  isActive
                    ? 'text-primary before:absolute before:left-1/2 before:top-0 before:h-0.5 before:w-7 before:-translate-x-1/2 before:bg-primary'
                    : 'text-text-muted hover:text-text',
                )}
              >
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
