import {
  FamilyMemberInputSchema,
  type FamilyMemberInput,
  type Profile,
} from '@insurance-agent/shared';
import {
  mapRowToProfile,
  type ProfileRow,
} from '@/features/profile/services/profile-service';
import { getSupabaseClient } from '@/lib/supabase';

const PROFILE_SELECT_COLUMNS =
  'id, user_id, parent_id, relationship, full_name, preferred_name, date_of_birth, gender, smoking_status, unit_system, theme_preference, avatar_url, archived_at, created_at, updated_at';

/**
 * Lists all profiles belonging to the authenticated user (SELF and dependants).
 * Isolated here for future backend portability.
 */
export async function listFamilyProfiles(
  userId: string,
  firebaseToken: string,
): Promise<Profile[]> {
  const supabase = getSupabaseClient(firebaseToken);

  const { data, error } = await supabase
    .from('profiles')
    .select(PROFILE_SELECT_COLUMNS)
    .or(`user_id.eq.${userId},parent_id.eq.${userId}`)
    .order('created_at', { ascending: true });

  if (error) {
    throw new Error(`Unable to load family profiles: ${error.message}`);
  }

  return ((data ?? []) as ProfileRow[]).map(mapRowToProfile);
}

/**
 * Returns a map of profileId -> active policy count for the authenticated user.
 */
export async function getPolicyCountsByProfile(
  firebaseToken: string,
): Promise<Record<string, number>> {
  const supabase = getSupabaseClient(firebaseToken);

  const { data, error } = await supabase
    .from('policies')
    .select('profile_id')
    .eq('status', 'ACTIVE');

  if (error) {
    throw new Error(`Unable to load policy counts: ${error.message}`);
  }

  const counts: Record<string, number> = {};
  for (const row of (data ?? []) as Array<{ profile_id: string }>) {
    counts[row.profile_id] = (counts[row.profile_id] ?? 0) + 1;
  }
  return counts;
}

/**
 * Creates a privacy-minimal family member profile using only nickname,
 * relationship, and optional birthday. Stores nickname in both full_name
 * and preferred_name to avoid collecting legal names.
 */
export async function createFamilyMember(
  userId: string,
  input: FamilyMemberInput,
  firebaseToken: string,
): Promise<Profile> {
  const parsed = FamilyMemberInputSchema.parse(input);
  const supabase = getSupabaseClient(firebaseToken);

  const { data, error } = await supabase
    .from('profiles')
    .insert({
      user_id: userId,
      parent_id: userId,
      relationship: parsed.relationship,
      full_name: parsed.nickname,
      preferred_name: parsed.nickname,
      date_of_birth: parsed.dateOfBirth || null,
    })
    .select(PROFILE_SELECT_COLUMNS)
    .single();

  if (error) {
    throw new Error(`Unable to add family member: ${error.message}`);
  }

  return mapRowToProfile(data as ProfileRow);
}

/**
 * Updates an existing family member profile (excluding SELF).
 */
export async function updateFamilyMember(
  profileId: string,
  userId: string,
  input: FamilyMemberInput,
  firebaseToken: string,
): Promise<Profile> {
  const parsed = FamilyMemberInputSchema.parse(input);
  const supabase = getSupabaseClient(firebaseToken);

  const { data, error } = await supabase
    .from('profiles')
    .update({
      relationship: parsed.relationship,
      full_name: parsed.nickname,
      preferred_name: parsed.nickname,
      date_of_birth: parsed.dateOfBirth || null,
    })
    .eq('id', profileId)
    .eq('parent_id', userId)
    .neq('relationship', 'SELF')
    .select(PROFILE_SELECT_COLUMNS)
    .single();

  if (error) {
    throw new Error(`Unable to update family member: ${error.message}`);
  }

  return mapRowToProfile(data as ProfileRow);
}

/**
 * Soft-archives a dependent family member profile while preserving linked policies.
 * Never archives SELF profiles.
 */
export async function archiveFamilyMember(
  profileId: string,
  userId: string,
  firebaseToken: string,
): Promise<Profile> {
  const supabase = getSupabaseClient(firebaseToken);

  const { data, error } = await supabase
    .from('profiles')
    .update({
      archived_at: new Date().toISOString(),
    })
    .eq('id', profileId)
    .eq('parent_id', userId)
    .neq('relationship', 'SELF')
    .select(PROFILE_SELECT_COLUMNS)
    .single();

  if (error) {
    throw new Error(`Unable to archive family member: ${error.message}`);
  }

  return mapRowToProfile(data as ProfileRow);
}

/**
 * Restores an archived dependent family member profile back to active status.
 */
export async function unarchiveFamilyMember(
  profileId: string,
  userId: string,
  firebaseToken: string,
): Promise<Profile> {
  const supabase = getSupabaseClient(firebaseToken);

  const { data, error } = await supabase
    .from('profiles')
    .update({
      archived_at: null,
    })
    .eq('id', profileId)
    .eq('parent_id', userId)
    .neq('relationship', 'SELF')
    .select(PROFILE_SELECT_COLUMNS)
    .single();

  if (error) {
    throw new Error(`Unable to restore family member: ${error.message}`);
  }

  return mapRowToProfile(data as ProfileRow);
}

/**
 * Deletes a dependent family member profile owned by the authenticated user.
 * Never deletes SELF profiles.
 */
export async function deleteFamilyMember(
  profileId: string,
  userId: string,
  firebaseToken: string,
): Promise<void> {
  const supabase = getSupabaseClient(firebaseToken);

  const { error } = await supabase
    .from('profiles')
    .delete()
    .eq('id', profileId)
    .eq('parent_id', userId)
    .neq('relationship', 'SELF');

  if (error) {
    throw new Error(`Unable to remove family member: ${error.message}`);
  }
}
