import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import DashboardPage from '../src/app/dashboard/page';

describe('DashboardPage', () => {
  it('renders OpenDesign page head, Ask block, summary strip, and Expiry Watch', () => {
    render(<DashboardPage />);
    expect(
      screen.getByRole('heading', {
        name: 'Ask About Your Coverage',
        level: 1,
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('group', { name: 'Asking About' }),
    ).toBeInTheDocument();
    expect(
      within(screen.getByRole('group', { name: 'Asking About' })).getByRole(
        'button',
        { name: /All/ },
      ),
    ).toHaveAttribute('aria-pressed', 'true');
    expect(
      screen.getByPlaceholderText('Am I covered for dental?'),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('region', { name: 'Coverage summary' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Expiry Watch' }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Your documents are encrypted and only visible to you/),
    ).toBeInTheDocument();
  });

  it('answers a suggested question with verdict badge, open exclusions, and clause citation', () => {
    render(<DashboardPage />);

    fireEvent.click(
      screen.getByRole('button', { name: 'Am I covered for dental?' }),
    );

    expect(screen.getByText('Not Covered')).toBeInTheDocument();
    expect(
      screen.getByText(/Outpatient dental care and routine dental scaling/),
    ).toBeVisible();

    fireEvent.click(
      screen.getByRole('button', {
        name: /GREAT SupremeHealth STANDARD & Rider · Section 6.2 · p. 18/,
      }),
    );

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(
      screen.getByText(/Section 6.2 · General Exclusions · p. 18/),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Close dialog' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('scopes policies when switching the Asking About profile', () => {
    render(<DashboardPage />);

    const profileGroup = screen.getByRole('group', { name: 'Asking About' });
    const lucasButton = within(profileGroup).getByRole('button', {
      name: /Lucas Tan/,
    });
    fireEvent.click(lucasButton);

    expect(lucasButton).toHaveAttribute('aria-pressed', 'true');
    expect(
      screen.getByText(/Answers use policies for/),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'All Policies (1)' }),
    ).toBeInTheDocument();
    expect(
      screen.getAllByText('PRUActive Protect (Junior)').length,
    ).toBeGreaterThanOrEqual(1);
  });

  it('opens policy detail dialog with visible exclusions when a ledger row is clicked', () => {
    render(<DashboardPage />);

    fireEvent.click(
      screen.getAllByRole('button', {
        name: /AIA Guaranteed Protect Plus III/,
      })[0],
    );

    const dialog = screen.getByRole('dialog');
    expect(dialog).toBeInTheDocument();
    expect(
      screen.getByText(/Pre-existing conditions not declared at application/),
    ).toBeVisible();
  });
});
