import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ProfileRow } from '@/features/profile/services/profile-service';

const mockMaybeSingle = vi.fn();
const mockSingle = vi.fn();
const mockInsert = vi.fn();
const mockUpdate = vi.fn();
const mockDelete = vi.fn();

const createChain = () => {
  const chain: Record<string, unknown> = {};
  chain.select = vi.fn(() => chain);
  chain.eq = vi.fn(() => chain);
  chain.or = vi.fn(() => chain);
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
  chain.maybeSingle = mockMaybeSingle;
  chain.single = mockSingle;
  return chain;
};

vi.mock('@/lib/supabase', () => ({
  getSupabaseClient: () => ({
    from: () => createChain(),
  }),
}));

import {
  deleteAllUserData,
  getOrCreatePersonalProfile,
  updatePersonalProfile,
  updateThemePreference,
} from '@/features/profile/services/profile-service';

const baseRow: ProfileRow = {
  id: '11111111-1111-4111-8111-111111111111',
  user_id: 'firebase-uid-123',
  parent_id: null,
  relationship: 'SELF',
  full_name: 'John Doe',
  preferred_name: 'John',
  date_of_birth: '1990-05-14',
  gender: 'MALE',
  smoking_status: false,
  unit_system: 'METRIC',
  theme_preference: 'DARK',
  avatar_url: null,
  archived_at: null,
  created_at: '2026-01-01T00:00:00.000Z',
  updated_at: '2026-01-01T00:00:00.000Z',
};

describe('profile-service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns existing SELF profile without inserting', async () => {
    mockMaybeSingle.mockResolvedValueOnce({ data: baseRow, error: null });

    const profile = await getOrCreatePersonalProfile(
      { uid: 'firebase-uid-123', displayName: 'John Doe' },
      'token-abc',
    );

    expect(profile.fullName).toBe('John Doe');
    expect(profile.unitSystem).toBe('METRIC');
    expect(profile.themePreference).toBe('DARK');
    expect(mockInsert).not.toHaveBeenCalled();
  });

  it('auto-provisions a SELF profile when none exists', async () => {
    mockMaybeSingle.mockResolvedValueOnce({ data: null, error: null });
    mockSingle.mockResolvedValueOnce({ data: baseRow, error: null });

    const profile = await getOrCreatePersonalProfile(
      {
        uid: 'firebase-uid-123',
        email: 'john.doe@example.com',
        initialThemePreference: 'DARK',
      },
      'token-abc',
    );

    expect(mockInsert).toHaveBeenCalledWith(
      expect.objectContaining({
        user_id: 'firebase-uid-123',
        parent_id: null,
        relationship: 'SELF',
        full_name: 'john.doe',
        unit_system: 'METRIC',
        theme_preference: 'DARK',
      }),
    );
    expect(profile.id).toBe(baseRow.id);
  });

  it('re-fetches on unique violation race condition (23505)', async () => {
    mockMaybeSingle.mockResolvedValueOnce({ data: null, error: null });
    mockSingle
      .mockResolvedValueOnce({ data: null, error: { code: '23505', message: 'duplicate' } })
      .mockResolvedValueOnce({ data: baseRow, error: null });

    const profile = await getOrCreatePersonalProfile(
      { uid: 'firebase-uid-123', displayName: 'John Doe' },
      'token-abc',
    );

    expect(profile.id).toBe(baseRow.id);
  });

  it('updates personal profile fields', async () => {
    mockSingle.mockResolvedValueOnce({
      data: { ...baseRow, unit_system: 'IMPERIAL', full_name: 'Jane Doe' },
      error: null,
    });

    const updated = await updatePersonalProfile(
      'firebase-uid-123',
      {
        fullName: 'Jane Doe',
        preferredName: 'Jane',
        dateOfBirth: '1992-07-08',
        gender: 'FEMALE',
        unitSystem: 'IMPERIAL',
        themePreference: 'LIGHT',
      },
      'token-abc',
    );

    expect(mockUpdate).toHaveBeenCalledWith({
      full_name: 'Jane Doe',
      preferred_name: 'Jane',
      date_of_birth: '1992-07-08',
      gender: 'FEMALE',
      unit_system: 'IMPERIAL',
      theme_preference: 'LIGHT',
    });
    expect(updated.unitSystem).toBe('IMPERIAL');
  });

  it('updates theme preference only', async () => {
    mockSingle.mockResolvedValueOnce({
      data: { ...baseRow, theme_preference: 'LIGHT' },
      error: null,
    });

    const updated = await updateThemePreference(
      'firebase-uid-123',
      'LIGHT',
      'token-abc',
    );

    expect(mockUpdate).toHaveBeenCalledWith({ theme_preference: 'LIGHT' });
    expect(updated.themePreference).toBe('LIGHT');
  });

  it('deletes all policies and profiles for the user', async () => {
    await deleteAllUserData('firebase-uid-123', 'token-abc');
    expect(mockDelete).toHaveBeenCalledTimes(2);
  });
});
