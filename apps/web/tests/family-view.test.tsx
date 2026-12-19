import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Profile } from '@insurance-agent/shared';

const mockReplace = vi.fn();
const mockListFamilyProfiles = vi.fn();
const mockGetPolicyCounts = vi.fn();
const mockCreateFamilyMember = vi.fn();
const mockUpdateFamilyMember = vi.fn();
const mockDeleteFamilyMember = vi.fn();
const mockArchiveFamilyMember = vi.fn();
const mockUnarchiveFamilyMember = vi.fn();

const mockUser = {
  uid: 'uid-1',
  displayName: 'John Doe',
  email: 'john@example.com',
  photoURL: null,
  getIdToken: vi.fn().mockResolvedValue('token-1'),
};

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: mockReplace }),
}));

vi.mock('@/features/auth/hooks/auth-context', () => ({
  useAuth: () => ({
    user: mockUser,
    loading: false,
  }),
}));

vi.mock('@/features/family/services/family-service', () => ({
  listFamilyProfiles: (...args: unknown[]) => mockListFamilyProfiles(...args),
  getPolicyCountsByProfile: (...args: unknown[]) => mockGetPolicyCounts(...args),
  createFamilyMember: (...args: unknown[]) => mockCreateFamilyMember(...args),
  updateFamilyMember: (...args: unknown[]) => mockUpdateFamilyMember(...args),
  deleteFamilyMember: (...args: unknown[]) => mockDeleteFamilyMember(...args),
  archiveFamilyMember: (...args: unknown[]) => mockArchiveFamilyMember(...args),
  unarchiveFamilyMember: (...args: unknown[]) => mockUnarchiveFamilyMember(...args),
}));

import { FamilyView } from '@/features/family/components/family-view';

const selfProfile: Profile = {
  id: '11111111-1111-4111-8111-111111111111',
  userId: 'uid-1',
  parentId: null,
  relationship: 'SELF',
  fullName: 'John Doe',
  preferredName: 'John',
  dateOfBirth: '1990-04-12',
  gender: 'MALE',
  smokingStatus: false,
  unitSystem: 'METRIC',
  themePreference: 'SYSTEM',
  avatarUrl: null,
};

const childProfile: Profile = {
  id: '22222222-2222-4222-8222-222222222222',
  userId: 'uid-1',
  parentId: 'uid-1',
  relationship: 'CHILD',
  fullName: 'Maya',
  preferredName: 'Maya',
  dateOfBirth: '2019-03-18',
  gender: null,
  smokingStatus: false,
  unitSystem: 'METRIC',
  themePreference: 'SYSTEM',
  avatarUrl: null,
};

describe('FamilyView', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockListFamilyProfiles.mockResolvedValue([selfProfile, childProfile]);
    mockGetPolicyCounts.mockResolvedValue({
      [selfProfile.id]: 2,
      [childProfile.id]: 1,
    });
  });

  it('renders SELF card linking to Settings and dependant card with SG date', async () => {
    render(<FamilyView />);

    expect(await screen.findByText('Maya')).toBeInTheDocument();
    expect(screen.getByText('You')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Edit in Settings' })).toHaveAttribute(
      'href',
      '/settings',
    );
    expect(screen.getByText(/18\/03\/2019/)).toBeInTheDocument();
    expect(screen.getByText(/1 active policy/)).toBeInTheDocument();
  });

  it('opens Add family member dialog with nickname, relationship, and optional birthday only', async () => {
    mockCreateFamilyMember.mockResolvedValueOnce({
      ...childProfile,
      id: '33333333-3333-4333-8333-333333333333',
      fullName: 'Noah',
      preferredName: 'Noah',
      dateOfBirth: null,
    });

    render(<FamilyView />);
    await screen.findByText('Maya');

    fireEvent.click(screen.getByRole('button', { name: 'Add family member' }));

    expect(screen.queryByLabelText(/Full Name/i)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/Gender/i)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/Smok/i)).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Nickname'), {
      target: { value: 'Noah' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Add member' }));

    await waitFor(() => {
      expect(mockCreateFamilyMember).toHaveBeenCalledWith(
        'uid-1',
        { nickname: 'Noah', relationship: 'CHILD', dateOfBirth: null },
        'token-1',
      );
    });
    expect(await screen.findByText('Noah')).toBeInTheDocument();
  });

  it('shows inline validation when nickname is blank', async () => {
    render(<FamilyView />);
    await screen.findByText('Maya');

    fireEvent.click(screen.getByRole('button', { name: 'Add family member' }));
    fireEvent.click(screen.getByRole('button', { name: 'Add member' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Nickname is required',
    );
    expect(mockCreateFamilyMember).not.toHaveBeenCalled();
  });

  it('confirms deletion with policy count warning before removing a dependant', async () => {
    mockDeleteFamilyMember.mockResolvedValueOnce(undefined);

    render(<FamilyView />);
    await screen.findByText('Maya');

    fireEvent.click(screen.getByRole('button', { name: 'Remove Maya' }));
    expect(screen.getByText('Remove Maya?')).toBeInTheDocument();
    expect(
      screen.getByText(/This will also delete 1 active policy/i),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Remove profile' }));

    await waitFor(() => {
      expect(mockDeleteFamilyMember).toHaveBeenCalledWith(
        childProfile.id,
        'uid-1',
        'token-1',
      );
    });
    expect(screen.queryByText('Maya')).not.toBeInTheDocument();
  });

  it('archives a dependant and restores them from the Archived section', async () => {
    const archivedChild: Profile = {
      ...childProfile,
      archivedAt: '2026-12-19T19:00:00.000Z',
    };
    mockArchiveFamilyMember.mockResolvedValueOnce(archivedChild);
    mockUnarchiveFamilyMember.mockResolvedValueOnce({
      ...childProfile,
      archivedAt: null,
    });

    render(<FamilyView />);
    await screen.findByText('Maya');

    fireEvent.click(screen.getByRole('button', { name: 'Archive Maya' }));

    await waitFor(() => {
      expect(mockArchiveFamilyMember).toHaveBeenCalledWith(
        childProfile.id,
        'uid-1',
        'token-1',
      );
    });
    expect(await screen.findByText('Archived (1)')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Archived (1)'));
    fireEvent.click(screen.getByRole('button', { name: 'Restore Maya' }));

    await waitFor(() => {
      expect(mockUnarchiveFamilyMember).toHaveBeenCalledWith(
        childProfile.id,
        'uid-1',
        'token-1',
      );
    });
    expect(screen.queryByText('Archived (1)')).not.toBeInTheDocument();
  });
});
