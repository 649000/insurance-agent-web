import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ProfileRow } from '@/features/profile/services/profile-service';

const mockInsert = vi.fn();
const mockUpdate = vi.fn();
const mockDelete = vi.fn();
const mockOrder = vi.fn();
const mockSingle = vi.fn();
const mockEq = vi.fn();
const mockNeq = vi.fn();

const createChain = () => {
  const chain: Record<string, unknown> = {};
  chain.select = vi.fn(() => chain);
  chain.or = vi.fn(() => chain);
  chain.order = mockOrder;
  chain.eq = (...args: unknown[]) => {
    mockEq(...args);
    return chain;
  };
  chain.neq = (...args: unknown[]) => {
    mockNeq(...args);
    return chain;
  };
  chain.insert = (payload: unknown) => {
    mockInsert(payload);
    return chain;
  };
  chain.update = (payload: unknown) => {
    mockUpdate(payload);
    return chain;
  };
  chain.delete = () => {
    mockDelete();
    return chain;
  };
  chain.single = mockSingle;
  return chain;
};

vi.mock('@/lib/supabase', () => ({
  getSupabaseClient: () => ({
    from: () => createChain(),
  }),
}));

import {
  archiveFamilyMember,
  createFamilyMember,
  deleteFamilyMember,
  listFamilyProfiles,
  unarchiveFamilyMember,
  updateFamilyMember,
} from '@/features/family/services/family-service';

const childRow: ProfileRow = {
  id: '22222222-2222-4222-8222-222222222222',
  user_id: 'uid-1',
  parent_id: 'uid-1',
  relationship: 'CHILD',
  full_name: 'Maya',
  preferred_name: 'Maya',
  date_of_birth: '2019-03-18',
  gender: null,
  smoking_status: false,
  unit_system: 'METRIC',
  theme_preference: 'SYSTEM',
  avatar_url: null,
  archived_at: null,
  created_at: '2026-01-01T00:00:00.000Z',
  updated_at: '2026-01-01T00:00:00.000Z',
};

describe('family-service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('lists family profiles ordered by creation time', async () => {
    mockOrder.mockResolvedValueOnce({ data: [childRow], error: null });

    const profiles = await listFamilyProfiles('uid-1', 'token-abc');
    expect(profiles).toHaveLength(1);
    expect(profiles[0]?.fullName).toBe('Maya');
  });

  it('creates a privacy-minimal family member using nickname only', async () => {
    mockSingle.mockResolvedValueOnce({ data: childRow, error: null });

    const created = await createFamilyMember(
      'uid-1',
      { nickname: '  Maya  ', relationship: 'CHILD', dateOfBirth: '2019-03-18' },
      'token-abc',
    );

    expect(mockInsert).toHaveBeenCalledWith({
      user_id: 'uid-1',
      parent_id: 'uid-1',
      relationship: 'CHILD',
      full_name: 'Maya',
      preferred_name: 'Maya',
      date_of_birth: '2019-03-18',
    });
    expect(created.id).toBe(childRow.id);
  });

  it('updates a dependent profile without touching SELF rows', async () => {
    mockSingle.mockResolvedValueOnce({
      data: { ...childRow, full_name: 'Maya Jr', preferred_name: 'Maya Jr' },
      error: null,
    });

    const updated = await updateFamilyMember(
      childRow.id,
      'uid-1',
      { nickname: 'Maya Jr', relationship: 'CHILD', dateOfBirth: null },
      'token-abc',
    );

    expect(mockUpdate).toHaveBeenCalledWith({
      relationship: 'CHILD',
      full_name: 'Maya Jr',
      preferred_name: 'Maya Jr',
      date_of_birth: null,
    });
    expect(mockNeq).toHaveBeenCalledWith('relationship', 'SELF');
    expect(updated.fullName).toBe('Maya Jr');
  });

  it('archives and restores a dependent profile without touching SELF rows', async () => {
    mockSingle.mockResolvedValueOnce({
      data: { ...childRow, archived_at: '2026-12-19T19:00:00.000Z' },
      error: null,
    });
    const archived = await archiveFamilyMember(childRow.id, 'uid-1', 'token-abc');
    expect(mockUpdate).toHaveBeenCalledWith(
      expect.objectContaining({ archived_at: expect.any(String) }),
    );
    expect(mockNeq).toHaveBeenCalledWith('relationship', 'SELF');
    expect(archived.archivedAt).toBeTruthy();

    mockSingle.mockResolvedValueOnce({
      data: { ...childRow, archived_at: null },
      error: null,
    });
    const restored = await unarchiveFamilyMember(childRow.id, 'uid-1', 'token-abc');
    expect(mockUpdate).toHaveBeenCalledWith({ archived_at: null });
    expect(restored.archivedAt).toBeNull();
  });

  it('guards deleteFamilyMember against deleting SELF profiles', async () => {
    mockNeq.mockResolvedValueOnce({ error: null });

    await deleteFamilyMember(childRow.id, 'uid-1', 'token-abc');
    expect(mockDelete).toHaveBeenCalled();
    expect(mockNeq).toHaveBeenCalledWith('relationship', 'SELF');
  });
});
