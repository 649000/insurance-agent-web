import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { User } from 'firebase/auth';

let mockAuthState: {
  user: User | null;
  emailVerified: boolean;
  loading: boolean;
  refreshUser: () => Promise<User | null>;
  signOut: () => Promise<void>;
};

vi.mock('@/features/auth/hooks/auth-context', () => ({
  useAuth: () => mockAuthState,
}));

import LandingPage from '../src/app/page';

describe('LandingPage', () => {
  beforeEach(() => {
    mockAuthState = {
      user: null,
      emailVerified: false,
      loading: false,
      refreshUser: vi.fn(),
      signOut: vi.fn(),
    };
  });

  it('renders hero headline, verdict ledger, and Sign In when signed out', () => {
    render(<LandingPage />);

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: /Read the Fine Print\s*\.\s*Before You Need It\./i,
      }),
    ).toBeInTheDocument();

    expect(screen.getByText('What Answers Sound Like')).toBeInTheDocument();
    expect(
      screen.getAllByText('MediShield Life · Illustrative example').length,
    ).toBeGreaterThanOrEqual(2);
    expect(
      screen.getByText(/yours, your children’s, and your parents’/i),
    ).toBeInTheDocument();

    const readLinks = screen.getAllByRole('link', {
      name: /Read Your Policies/i,
    });
    expect(readLinks).toHaveLength(2);
    readLinks.forEach((link) => expect(link).toHaveAttribute('href', '/signup'));

    expect(screen.getByRole('link', { name: 'Sign In' })).toHaveAttribute(
      'href',
      '/login',
    );
    expect(
      screen.getByRole('link', { name: /Already Have an Account\? Sign In/i }),
    ).toHaveAttribute('href', '/login');
    expect(
      screen.queryByRole('link', { name: /Open the App/i }),
    ).not.toBeInTheDocument();
  });

  it('switches header, hero, and closing CTAs to Open the App when signed in', () => {
    mockAuthState.user = { uid: 'user-1', email: 'alice@example.com' } as User;

    render(<LandingPage />);

    const openAppLinks = screen.getAllByRole('link', { name: /Open the App/i });
    expect(openAppLinks).toHaveLength(3);
    openAppLinks.forEach((link) =>
      expect(link).toHaveAttribute('href', '/dashboard'),
    );

    expect(
      screen.queryByRole('link', { name: 'Sign In' }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('link', { name: /Already Have an Account\? Sign In/i }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('link', { name: /Read Your Policies/i }),
    ).not.toBeInTheDocument();
  });

  it('renders MediShield Life sample answer sheet, independent section, and FAQ', () => {
    render(<LandingPage />);

    expect(
      screen.getByRole('heading', {
        name: 'A Straight Answer, Page Number Attached',
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/“I’m hospitalised for surgery\. Is that covered\?”/),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/cosmetic treatment, routine dental work/i),
    ).toBeInTheDocument();

    expect(screen.getByText('Nothing to Sell.')).toBeInTheDocument();
    expect(screen.getByText('Everything to Show.')).toBeInTheDocument();

    expect(screen.getByText('Is This Insurance Advice?')).toBeInTheDocument();
    expect(
      screen.getByText('Which Policy Types Are Supported?'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('How Do You Protect My Data Under PDPA?'),
    ).toBeInTheDocument();
  });

  it('toggles dark mode from the header theme button', () => {
    localStorage.clear();
    document.documentElement.classList.remove('dark');

    render(<LandingPage />);

    const toggle = screen.getByRole('button', {
      name: /Switch to Dark Mode/i,
    });
    expect(toggle).toHaveAttribute('aria-pressed', 'false');

    fireEvent.click(toggle);

    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(localStorage.getItem('aia.theme')).toBe('dark');
    expect(
      screen.getByRole('button', { name: /Switch to Light Mode/i }),
    ).toHaveAttribute('aria-pressed', 'true');
  });
});
