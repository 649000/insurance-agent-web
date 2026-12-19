import * as React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export interface LegalTocItem {
  id: string;
  label: string;
}

interface LegalPageLayoutProps {
  title: string;
  lede: string;
  effectiveDate: string;
  currentPath: '/terms' | '/privacy';
  toc: LegalTocItem[];
  children: React.ReactNode;
}

/**
 * Shared public layout for legal pages (/terms, /privacy) adapted from
 * OpenDesign with mobile-first spacing, in-page section links, and zero
 * authenticated shell chrome.
 */
export function LegalPageLayout({
  title,
  lede,
  effectiveDate,
  currentPath,
  toc,
  children,
}: LegalPageLayoutProps) {
  return (
    <div className="flex min-h-dvh flex-col bg-surface text-text">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-on-primary"
      >
        Skip to content
      </a>

      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex min-h-[68px] max-w-[1160px] items-center justify-between gap-3 px-4 sm:min-h-[72px] sm:px-6">
          <Link
            href="/"
            aria-label="Artificial Insurance Agent — home"
            className="inline-flex min-h-11 shrink-0 items-center gap-2.5 rounded-sm text-text no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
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
          </Link>

          <nav
            aria-label="Public"
            className="hidden items-center gap-1 sm:flex"
          >
            <Link
              href="/privacy"
              aria-current={currentPath === '/privacy' ? 'page' : undefined}
              className={
                currentPath === '/privacy'
                  ? 'inline-flex min-h-11 items-center rounded-lg bg-primary-subtle px-3 py-2 text-sm font-semibold text-primary no-underline'
                  : 'inline-flex min-h-11 items-center rounded-lg px-3 py-2 text-sm font-semibold text-text no-underline transition-colors hover:bg-primary-subtle hover:text-primary'
              }
            >
              Privacy
            </Link>
            <Link
              href="/terms"
              aria-current={currentPath === '/terms' ? 'page' : undefined}
              className={
                currentPath === '/terms'
                  ? 'inline-flex min-h-11 items-center rounded-lg bg-primary-subtle px-3 py-2 text-sm font-semibold text-primary no-underline'
                  : 'inline-flex min-h-11 items-center rounded-lg px-3 py-2 text-sm font-semibold text-text no-underline transition-colors hover:bg-primary-subtle hover:text-primary'
              }
            >
              Terms
            </Link>
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/login"
              className="inline-flex min-h-11 items-center justify-center rounded-lg px-3 py-2 text-sm font-semibold text-text no-underline transition-colors hover:bg-primary-subtle hover:text-primary"
            >
              Sign in
            </Link>
            <Link
              href="/signup"
              className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg border border-border-strong bg-surface-raised px-3.5 py-2 text-sm font-semibold text-text no-underline transition-colors hover:border-primary hover:bg-primary-subtle hover:text-primary max-[389px]:hidden"
            >
              <span>Create account</span>
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </header>

      <main id="main" className="flex-1 px-4 py-8 sm:px-6 sm:py-12">
        <div className="mx-auto max-w-[920px]">
          <header className="mb-8 space-y-2.5">
            <p className="text-sm font-semibold tracking-wide text-text-muted">
              Legal
            </p>
            <h1 className="text-[2rem] font-semibold leading-[1.15] tracking-tight text-text sm:text-[2.5rem]">
              {title}
            </h1>
            <p className="max-w-[60ch] text-base leading-relaxed text-text-muted sm:text-lg">
              {lede}
            </p>
            <p className="text-sm font-medium text-text-muted">
              Effective {effectiveDate}
            </p>
          </header>

          <div className="overflow-hidden rounded-lg border border-border bg-surface-raised">
            <nav
              aria-label="On this page"
              className="flex flex-wrap gap-2 border-b border-border bg-surface px-4 py-3 sm:px-6"
            >
              {toc.map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  className="inline-flex min-h-9 items-center rounded-md px-2.5 py-1 text-sm font-semibold text-text-muted no-underline transition-colors hover:bg-primary-subtle hover:text-primary"
                >
                  {item.label}
                </a>
              ))}
            </nav>

            <div className="space-y-8 px-4 py-6 sm:px-8 sm:py-8">
              {children}
            </div>
          </div>
        </div>
      </main>

      <footer className="border-t border-[#2A3540] bg-[#11181F] text-[#F2F5F7]">
        <div className="mx-auto flex max-w-[1160px] flex-col gap-5 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 text-sm font-semibold text-[#F2F5F7] no-underline"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logos/agent-icon-dark.svg"
              alt=""
              width={26}
              height={26}
              className="h-[26px] w-[26px] shrink-0"
            />
            <span className="flex flex-col">
              Artificial Insurance Agent
              <small className="font-normal text-[#A9B4BE]">
                Know what you&apos;re covered for.
              </small>
            </span>
          </Link>

          <nav
            aria-label="Supporting pages"
            className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold text-[#A9B4BE]"
          >
            <Link href="/" className="hover:text-[#F2F5F7] no-underline">
              Home
            </Link>
            <Link href="/login" className="hover:text-[#F2F5F7] no-underline">
              Sign in
            </Link>
            <Link href="/signup" className="hover:text-[#F2F5F7] no-underline">
              Create account
            </Link>
            <Link href="/privacy" className="hover:text-[#F2F5F7] no-underline">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-[#F2F5F7] no-underline">
              Terms of Use
            </Link>
          </nav>

          <p className="text-sm text-[#A9B4BE]">
            © 2026 Artificial Insurance Agent
          </p>
        </div>
      </footer>
    </div>
  );
}
