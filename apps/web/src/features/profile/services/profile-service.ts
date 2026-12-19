import {
  UpdatePersonalProfileSchema,
  type Profile,
  type ProfileGender,
  type ProfileRelationship,
  type ThemePreference,
  type UnitSystem,
  type UpdatePersonalProfileInput,
} from '@insurance-agent/shared';
import { getSupabaseClient } from '@/lib/supabase';

export interface ProfileRow {
  id: string;
  user_id: string;
  parent_id: string | null;
  relationship: ProfileRelationship;
  full_name: string;
  preferred_name: string | null;
  date_of_birth: string | null;
  gender: ProfileGender | null;
  smoking_status: boolean;
  unit_system: UnitSystem | null;
  theme_preference: ThemePreference | null;
  avatar_url: string | null;
  archived_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface AuthProfileSeed {
  uid: string;
  displayName?: string | null;
  email?: string | null;
  photoURL?: string | null;
  initialThemePreference?: ThemePreference;
}

const PROFILE_SELECT_COLUMNS =
  'id, user_id, parent_id, relationship, full_name, preferred_name, date_of_birth, gender, smoking_status, unit_system, theme_preference, avatar_url, archived_at, created_at, updated_at';

export function mapRowToProfile(row: ProfileRow): Profile {
  return {
    id: row.id,
    userId: row.user_id,
    parentId: row.parent_id,
    relationship: row.relationship,
    fullName: row.full_name,
    preferredName: row.preferred_name,
    dateOfBirth: row.date_of_birth,
    gender: row.gender,
    smokingStatus: Boolean(row.smoking_status),
    unitSystem: row.unit_system ?? 'METRIC',
    themePreference: row.theme_preference ?? 'SYSTEM',
    avatarUrl: row.avatar_url,
    archivedAt: row.archived_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function deriveDefaultFullName(
  displayName?: string | null,
  email?: string | null,
): string {
  const trimmedName = displayName?.trim();
  if (trimmedName) return trimmedName.slice(0, 100);

  const localPart = email?.split('@')[0]?.trim();
  if (localPart) return localPart.slice(0, 100);

  return 'Account Holder';
}

function isUniqueViolation(error: { code?: string; message?: string }): boolean {
  return error.code === '23505';
}

/**
 * Fetches the signed-in user's SELF profile record, auto-provisioning one on first load.
 * All queries are isolated here so they can later move behind a Lambda API without UI changes.
 */
export async function getOrCreatePersonalProfile(
  seed: AuthProfileSeed,
  firebaseToken: string,
): Promise<Profile> {
  const supabase = getSupabaseClient(firebaseToken);

  const { data: existing, error: fetchError } = await supabase
    .from('profiles')
    .select(PROFILE_SELECT_COLUMNS)
    .eq('user_id', seed.uid)
    .eq('relationship', 'SELF')
    .maybeSingle();

  if (fetchError) {
    throw new Error(`Unable to load profile: ${fetchError.message}`);
  }

  if (existing) {
    return mapRowToProfile(existing as ProfileRow);
  }

  const insertPayload = {
    user_id: seed.uid,
    parent_id: null,
    relationship: 'SELF' as const,
    full_name: deriveDefaultFullName(seed.displayName, seed.email),
    preferred_name: null,
    avatar_url: seed.photoURL ?? null,
    unit_system: 'METRIC' as const,
    theme_preference: seed.initialThemePreference ?? ('SYSTEM' as const),
  };

  const { data: created, error: insertError } = await supabase
    .from('profiles')
    .insert(insertPayload)
    .select(PROFILE_SELECT_COLUMNS)
    .single();

  if (insertError) {
    if (isUniqueViolation(insertError)) {
      const { data: refetched, error: refetchError } = await supabase
        .from('profiles')
        .select(PROFILE_SELECT_COLUMNS)
        .eq('user_id', seed.uid)
        .eq('relationship', 'SELF')
        .single();

      if (refetchError) {
        throw new Error(`Unable to load profile: ${refetchError.message}`);
      }
      return mapRowToProfile(refetched as ProfileRow);
    }

    throw new Error(`Unable to create profile: ${insertError.message}`);
  }

  return mapRowToProfile(created as ProfileRow);
}

/**
 * Updates the authenticated user's personal info and preferences under RLS.
 */
export async function updatePersonalProfile(
  userId: string,
  input: UpdatePersonalProfileInput,
  firebaseToken: string,
): Promise<Profile> {
  const parsed = UpdatePersonalProfileSchema.parse(input);
  const supabase = getSupabaseClient(firebaseToken);

  const { data, error } = await supabase
    .from('profiles')
    .update({
      full_name: parsed.fullName,
      preferred_name: parsed.preferredName || null,
      date_of_birth: parsed.dateOfBirth || null,
      gender: parsed.gender ?? null,
      unit_system: parsed.unitSystem,
      theme_preference: parsed.themePreference,
    })
    .eq('user_id', userId)
    .eq('relationship', 'SELF')
    .select(PROFILE_SELECT_COLUMNS)
    .single();

  if (error) {
    throw new Error(`Unable to save profile: ${error.message}`);
  }

  return mapRowToProfile(data as ProfileRow);
}

/**
 * Persists only the user's theme preference to their SELF profile record.
 */
export async function updateThemePreference(
  userId: string,
  themePreference: ThemePreference,
  firebaseToken: string,
): Promise<Profile> {
  const supabase = getSupabaseClient(firebaseToken);

  const { data, error } = await supabase
    .from('profiles')
    .update({
      theme_preference: themePreference,
    })
    .eq('user_id', userId)
    .eq('relationship', 'SELF')
    .select(PROFILE_SELECT_COLUMNS)
    .single();

  if (error) {
    throw new Error(`Unable to save theme preference: ${error.message}`);
  }

  return mapRowToProfile(data as ProfileRow);
}

/**
 * Permanently deletes all policies and profiles (including dependants and
 * archived profiles) owned by the authenticated user under RLS.
 */
export async function deleteAllUserData(
  userId: string,
  firebaseToken: string,
): Promise<void> {
  const supabase = getSupabaseClient(firebaseToken);

  const { error: policiesError } = await supabase
    .from('policies')
    .delete()
    .eq('user_id', userId);

  if (policiesError) {
    throw new Error(`Unable to delete your policies: ${policiesError.message}`);
  }

  const { error: profilesError } = await supabase
    .from('profiles')
    .delete()
    .or(`user_id.eq.${userId},parent_id.eq.${userId}`);

  if (profilesError) {
    throw new Error(`Unable to delete your profiles: ${profilesError.message}`);
  }
}
