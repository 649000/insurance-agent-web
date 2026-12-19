import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import PrivacyPage from '@/app/privacy/page';
import TermsPage from '@/app/terms/page';

describe('Public Legal Pages', () => {
  it('renders Terms of Use with effective date and without preview disclaimers', () => {
    const { container } = render(<TermsPage />);

    expect(
      screen.getByRole('heading', { level: 1, name: 'Terms of Use' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Effective 19 Dec 2026')).toBeInTheDocument();
    expect(container.textContent).not.toMatch(/preview build/i);
    expect(container.textContent).toMatch(/not an insurer/i);
    expect(container.textContent).toMatch(/financial adviser/i);
  });

  it('renders Privacy Policy with PDPA no-NRIC commitment and family profile isolation', () => {
    const { container } = render(<PrivacyPage />);

    expect(
      screen.getByRole('heading', { level: 1, name: 'Privacy Policy' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Effective 19 Dec 2026')).toBeInTheDocument();
    expect(container.textContent).not.toMatch(/preview build/i);
    expect(container.textContent).toMatch(/NRIC/i);
    expect(container.textContent).toMatch(/PDPA/i);
    expect(container.textContent).toMatch(/Row Level Security/i);
  });
});
