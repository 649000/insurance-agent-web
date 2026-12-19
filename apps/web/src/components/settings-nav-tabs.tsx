'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Shield, User } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SettingsTab {
  label: string;
  href: string;
  icon: typeof User;
}

const SETTINGS_TABS: SettingsTab[] = [
  {
    label: 'Account Profile',
    href: '/settings',
    icon: User,
  },
  {
    label: 'Sign-in & Security',
    href: '/settings/security',
    icon: Shield,
  },
];

function normalizePath(pathname: string): string {
  if (pathname.length > 1 && pathname.endsWith('/')) {
    return pathname.slice(0, -1);
  }
  return pathname;
}

/**
 * Shared underline sub-tab bar linking the two Settings pages under one
 * consistent top-level Settings navigation entry.
 */
export function SettingsNavTabs() {
  const pathname = normalizePath(usePathname());

  return (
    <nav
      aria-label="Settings sections"
      className="-mx-4 flex overflow-x-auto border-b border-border px-4 sm:mx-0 sm:px-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      <div className="flex min-w-max gap-1">
        {SETTINGS_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = pathname === tab.href;

          return (
            <Link
              key={tab.href}
              href={tab.href}
              aria-current={isActive ? 'page' : undefined}
              className={cn(
                'inline-flex min-h-11 items-center gap-2 whitespace-nowrap border-b-2 px-3 py-2.5 text-sm font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
                isActive
                  ? 'border-primary text-primary'
                  : 'border-transparent text-text-muted hover:border-border-strong hover:text-text',
              )}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
