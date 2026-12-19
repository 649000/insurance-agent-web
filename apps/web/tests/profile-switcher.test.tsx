import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ProfileSwitcher } from '../src/features/dashboard/components/profile-switcher';
import type { SampleProfile } from '../src/features/dashboard/data/sample-digest';

const MANY_PROFILES: SampleProfile[] = [
  { id: 'self', name: 'Alice Tan', relation: 'You' },
  { id: 'child-1', name: 'Lucas Tan', relation: 'Child' },
  { id: 'child-2', name: 'Maya Tan', relation: 'Child' },
  { id: 'child-3', name: 'Noah Tan', relation: 'Child' },
  { id: 'parent-1', name: 'Mei Ling', relation: 'Child' },
  { id: 'parent-2', name: 'David Tan', relation: 'Child' },
];

describe('ProfileSwitcher', () => {
  it('caps inline pills at 4 and opens a searchable picker for overflow profiles', () => {
    const onSelect = vi.fn();
    render(
      <ProfileSwitcher
        profiles={MANY_PROFILES}
        policyCounts={{ self: 3, 'child-1': 1, 'parent-2': 2 }}
        totalPolicyCount={6}
        selectedProfileId="all"
        onSelect={onSelect}
      />,
    );

    const group = screen.getByRole('group', { name: 'Asking About' });
    expect(within(group).getByRole('button', { name: /Alice Tan/ })).toBeInTheDocument();
    expect(within(group).queryByRole('button', { name: /David Tan/ })).not.toBeInTheDocument();

    fireEvent.click(within(group).getByRole('button', { name: /\+2 more/ }));

    const dialog = screen.getByRole('dialog');
    expect(dialog).toBeInTheDocument();

    fireEvent.change(within(dialog).getByLabelText('Search profiles'), {
      target: { value: 'David' },
    });
    expect(within(dialog).queryByText('Maya Tan')).not.toBeInTheDocument();

    fireEvent.click(within(dialog).getByRole('button', { name: /David Tan/ }));
    expect(onSelect).toHaveBeenCalledWith('parent-2');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('keeps an overflow selected profile visible inline', () => {
    render(
      <ProfileSwitcher
        profiles={MANY_PROFILES}
        policyCounts={{ 'parent-2': 2 }}
        totalPolicyCount={6}
        selectedProfileId="parent-2"
        onSelect={vi.fn()}
      />,
    );

    const group = screen.getByRole('group', { name: 'Asking About' });
    expect(
      within(group).getByRole('button', { name: /David Tan/ }),
    ).toHaveAttribute('aria-pressed', 'true');
  });
});
