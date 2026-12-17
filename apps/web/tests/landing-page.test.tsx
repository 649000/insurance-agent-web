import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import LandingPage from '../src/app/page';

describe('LandingPage', () => {
  it('renders hero headline, verdict ledger, and primary navigation links', () => {
    render(<LandingPage />);

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: /Read the Fine Print\s*\.\s*Before You Need It\./i,
      }),
    ).toBeInTheDocument();

    expect(screen.getByText('What Answers Sound Like')).toBeInTheDocument();
    expect(
      screen.getByText('HarbourShield Hospital Plan · Section 3.1 · p. 8'),
    ).toBeInTheDocument();

    expect(
      screen.getAllByRole('link', { name: /Read Your Policies/i })[0],
    ).toHaveAttribute('href', '/signup');
    expect(
      screen.getByRole('link', { name: /Open the App/i }),
    ).toHaveAttribute('href', '/dashboard');
    expect(screen.getByRole('link', { name: 'Sign In' })).toHaveAttribute(
      'href',
      '/login',
    );
  });

  it('renders sample coverage answer sheet, independent section, and FAQ', () => {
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
      screen.getByText(/routine dental surgery, cosmetic treatment/i),
    ).toBeInTheDocument();

    expect(screen.getByText('Nothing to Sell.')).toBeInTheDocument();
    expect(screen.getByText('Everything to Show.')).toBeInTheDocument();

    expect(screen.getByText('Is This Insurance Advice?')).toBeInTheDocument();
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
