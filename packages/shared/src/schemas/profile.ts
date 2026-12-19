import { z } from 'zod';

export const PROFILE_RELATIONSHIPS = [
  'SELF',
  'CHILD',
  'SPOUSE',
  'PARENT',
  'DEPENDENT',
] as const;

export type ProfileRelationship = (typeof PROFILE_RELATIONSHIPS)[number];

export const DEPENDENT_RELATIONSHIPS = [
  'SPOUSE',
  'CHILD',
  'PARENT',
  'DEPENDENT',
] as const;

export type DependentRelationship = (typeof DEPENDENT_RELATIONSHIPS)[number];

export const UNIT_SYSTEMS = ['METRIC', 'IMPERIAL'] as const;

export type UnitSystem = (typeof UNIT_SYSTEMS)[number];

export const THEME_PREFERENCES = ['LIGHT', 'DARK', 'SYSTEM'] as const;

export type ThemePreference = (typeof THEME_PREFERENCES)[number];

export const PROFILE_GENDERS = ['MALE', 'FEMALE', 'OTHER'] as const;

export type ProfileGender = (typeof PROFILE_GENDERS)[number];

export const ProfileSchema = z.object({
  id: z.string().uuid(),
  // Firebase Auth UID of the account owner
  userId: z.string().min(1),
  // null if profile represents the primary user (SELF), or points to primary user id for dependents
  parentId: z.string().nullable().default(null),
  relationship: z.enum(PROFILE_RELATIONSHIPS).default('SELF'),
  fullName: z.string().trim().min(1, 'Full name is required').max(100),
  preferredName: z.string().trim().max(50).optional().nullable(),
  dateOfBirth: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date of birth must be in YYYY-MM-DD format')
    .optional()
    .nullable(),
  gender: z.enum(PROFILE_GENDERS).optional().nullable(),
  smokingStatus: z.boolean().default(false),
  unitSystem: z.enum(UNIT_SYSTEMS).default('METRIC'),
  themePreference: z.enum(THEME_PREFERENCES).default('SYSTEM'),
  avatarUrl: z.string().url().optional().nullable(),
  archivedAt: z.string().datetime().optional().nullable(),
  createdAt: z.string().datetime().optional(),
  updatedAt: z.string().datetime().optional(),
});

export type Profile = z.infer<typeof ProfileSchema>;

export const UpdatePersonalProfileSchema = z.object({
  fullName: z.string().trim().min(1, 'Full name is required').max(100),
  preferredName: z.string().trim().max(50).optional().nullable(),
  dateOfBirth: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date of birth must be in YYYY-MM-DD format')
    .optional()
    .nullable(),
  gender: z.enum(PROFILE_GENDERS).optional().nullable(),
  unitSystem: z.enum(UNIT_SYSTEMS).default('METRIC'),
  themePreference: z.enum(THEME_PREFERENCES).default('SYSTEM'),
});

export type UpdatePersonalProfileInput = z.infer<
  typeof UpdatePersonalProfileSchema
>;

export const CreateChildProfileSchema = ProfileSchema.omit({
  id: true,
  userId: true,
  parentId: true,
  relationship: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  relationship: z.literal('CHILD').default('CHILD'),
});

export type CreateChildProfileInput = z.infer<typeof CreateChildProfileSchema>;

/**
 * Privacy-minimal schema for creating or editing family member profiles.
 * Omits legal full name, gender, smoking status, and any NRIC/FIN fields.
 */
export const FamilyMemberInputSchema = z.object({
  nickname: z.string().trim().min(1, 'Nickname is required').max(50),
  relationship: z.enum(DEPENDENT_RELATIONSHIPS),
  dateOfBirth: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Birthday must be in YYYY-MM-DD format')
    .optional()
    .nullable(),
});

export type FamilyMemberInput = z.infer<typeof FamilyMemberInputSchema>;
