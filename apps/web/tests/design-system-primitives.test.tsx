import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { ExpiryBadge } from '../src/components/ui/expiry-badge';
import { ExclusionCallout } from '../src/components/ui/exclusion-callout';
import { PrivacyIndicator } from '../src/components/ui/privacy-indicator';
import { EmptyState } from '../src/components/ui/empty-state';

describe('Design System Domain Primitives', () => {
  describe('ExpiryBadge', () => {
    const refDate = new Date('2026-12-18');

    it('renders covered status when more than 60 days remain', () => {
      render(<ExpiryBadge expiryDate="2027-03-18" referenceDate={refDate} />);
      expect(screen.getByText(/18 Mar 2027 \(90 days left\)/)).toBeInTheDocument();
    });

    it('renders caution status when 60 days or fewer remain', () => {
      render(<ExpiryBadge expiryDate="2027-01-17" referenceDate={refDate} />);
      expect(screen.getByText(/17 Jan 2027 \(30 days left\)/)).toBeInTheDocument();
    });

    it('renders not-covered status when lapsed', () => {
      render(<ExpiryBadge expiryDate="2026-12-01" referenceDate={refDate} />);
      expect(screen.getByText(/1 Dec 2026 \(Lapsed\)/)).toBeInTheDocument();
    });
  });

  describe('ExclusionCallout', () => {
    it('renders exclusions visibly without collapsing', () => {
      render(
        <ExclusionCallout
          exclusions={['Pre-existing conditions', 'Cosmetic dental procedures']}
        />,
      );
      expect(screen.getByText('Not covered by this policy')).toBeVisible();
      expect(screen.getByText('Pre-existing conditions')).toBeVisible();
      expect(screen.getByText('Cosmetic dental procedures')).toBeVisible();
    });

    it('returns null when exclusions list is empty', () => {
      const { container } = render(<ExclusionCallout exclusions={[]} />);
      expect(container).toBeEmptyDOMElement();
    });
  });

  describe('PrivacyIndicator', () => {
    it('renders privacy assurance copy and link', () => {
      render(<PrivacyIndicator />);
      expect(
        screen.getByText(/Your documents are encrypted and only visible to you/),
      ).toBeInTheDocument();
      expect(
        screen.getByRole('link', { name: /Privacy & data controls/i }),
      ).toHaveAttribute('href', '/settings');
    });
  });

  describe('EmptyState', () => {
    it('renders plain-English message and invokes action callback', () => {
      const onAction = vi.fn();
      render(
        <EmptyState
          message="You have not added any policies yet."
          onAction={onAction}
        />,
      );
      expect(
        screen.getByText('You have not added any policies yet.'),
      ).toBeInTheDocument();
      fireEvent.click(
        screen.getByRole('button', { name: 'Add your first policy' }),
      );
      expect(onAction).toHaveBeenCalledTimes(1);
    });
  });
});
