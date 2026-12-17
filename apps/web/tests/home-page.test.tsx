import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import DashboardPage from '../src/app/dashboard/page';

describe('DashboardPage', () => {
  it('renders portfolio heading, Ask Bar, and Singapore insurance context', () => {
    render(<DashboardPage />);
    expect(screen.getByText('Family Insurance Portfolio')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Ask about your coverage')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /I need to make a claim/i })).toBeInTheDocument();
    expect(screen.getByText('Alice Tan')).toBeInTheDocument();
    expect(screen.getByText('Lucas Tan')).toBeInTheDocument();
  });

  it('displays active policy cards with exclusions and privacy indicator', () => {
    render(<DashboardPage />);
    expect(screen.getByText('AIA Guaranteed Protect Plus III')).toBeInTheDocument();
    expect(screen.getByText('GREAT SupremeHealth STANDARD & Rider')).toBeInTheDocument();
    expect(screen.getByText(/Pre-existing conditions not declared/)).toBeVisible();
    expect(
      screen.getByText(/Your documents are encrypted and only visible to you/),
    ).toBeInTheDocument();
  });
});
