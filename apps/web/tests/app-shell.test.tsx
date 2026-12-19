import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

let mockPathname = '/';

vi.mock('next/navigation', () => ({
  usePathname: () => mockPathname,
  useRouter: () => ({ push: vi.fn() }),
}));

vi.mock('@/features/auth/hooks/auth-context', () => ({
  useAuth: () => ({
    user: null,
    emailVerified: false,
    loading: false,
    refreshUser: vi.fn(),
    signOut: vi.fn(),
  }),
}));

import { AppShell } from '@/components/app-shell';

describe('AppShell', () => {
  it.each([
    '/',
    '/login',
    '/login/',
    '/signup',
    '/signup/',
    '/forgot-password',
    '/forgot-password/',
    '/terms',
    '/terms/',
    '/privacy',
    '/privacy/',
  ])('bypasses authenticated shell chrome on %s', (route) => {
    mockPathname = route;
    render(
      <AppShell>
        <div>Page content</div>
      </AppShell>,
    );

    expect(screen.getByText('Page content')).toBeInTheDocument();
    expect(
      screen.queryByRole('navigation', { name: 'Primary navigation' }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('navigation', { name: 'Mobile navigation' }),
    ).not.toBeInTheDocument();
  });

  it('renders OpenDesign topbar and 3-tab mobile navigation on /dashboard/', () => {
    mockPathname = '/dashboard/';
    render(
      <AppShell>
        <div>Dashboard content</div>
      </AppShell>,
    );

    expect(screen.getByText('Dashboard content')).toBeInTheDocument();
    const topNav = screen.getByRole('navigation', {
      name: 'Primary navigation',
    });
    expect(topNav).toBeInTheDocument();
    const mobileNav = screen.getByRole('navigation', {
      name: 'Mobile navigation',
    });
    expect(mobileNav).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: 'Ask' })).toHaveLength(2);
    expect(screen.getAllByRole('link', { name: 'Policies' })).toHaveLength(2);
    expect(screen.getAllByRole('link', { name: 'Family' })).toHaveLength(2);
    expect(screen.getAllByRole('link', { name: 'Settings' })).toHaveLength(2);
  });
});
