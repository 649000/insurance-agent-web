## Context

See `proposal.md` for motivation and scope. The repository already includes:
- `public.profiles` in `supabase/migrations/20261122042435_init_schema.sql` with `user_id`, `parent_id`, `relationship`, `full_name`, `preferred_name`, `date_of_birth`, `gender`, `smoking_status`, `avatar_url`, and RLS policies scoped to `public.firebase_uid()`.
- `packages/shared/src/schemas/profile.ts` with `ProfileSchema` and `CreateChildProfileSchema`.
- `apps/web/src/components/app-shell.tsx` with a `/settings` nav item (currently missing its page) and an inline `getInitials()` helper duplicated in `profile-switcher.tsx`.
- `apps/web/src/components/theme-toggle.tsx` managing `aia.theme` in `localStorage` and toggling `.dark` / `data-theme` on `<html>`.
- `services/functions/lambda_handlers.py`, which currently contains only stateless calculation and S3 presigned URL handlers (no database pool yet).

## Goals / Non-Goals

**Goals:**
- Reuse and extend `public.profiles` as the single source of truth for a user's `SELF` profile and preferences (`unit_system`, `theme_preference`).
- Enforce single-`SELF`-profile-per-user and strict multi-tenant / dependent RLS invariants at the database level.
- Provide a clean, mobile-first `/settings` page for personal info, unit preference, theme preference, and quick navigation to `/settings/security`.
- Centralise avatar initials logic and rendering in `@insurance-agent/shared` and `<UserAvatar />`.
- Sync theme preference bidirectionally between the user's database profile, `document.documentElement`, and `localStorage` (`aia.theme`).

**Non-Goals:**
- Image upload / storage pipeline for custom avatar photos (existing `avatar_url` field is supported for display and fallback, e.g., from Google Auth).
- Full family/dependent profile CRUD UI (separate feature slice; existing `parent_id` and `relationship` schema remain untouched and compatible).
- Adding a Python Lambda database pool for profile CRUD (profile reads/writes are isolated in `profile-service.ts` so they can migrate behind Lambda later if desired).
- Any NRIC/FIN fields or validation rules for collecting government IDs.

## Decisions

1. **Reuse `public.profiles` (`relationship = 'SELF'`) instead of creating a separate `user_preferences` table**
   - *Rationale*: `public.profiles` already exists with `user_id`, `full_name`, `preferred_name`, `date_of_birth`, `gender`, `avatar_url`, and RLS policies. Adding `unit_system` and `theme_preference` columns plus a partial unique index `UNIQUE (user_id) WHERE relationship = 'SELF'` avoids an extra join and keeps the schema simple.
   - *Alternative considered*: Separate `user_settings` table. Rejected as unnecessary indirection for two scalar preference columns.

2. **RLS-protected Supabase PostgREST mutations behind `profile-service.ts`**
   - *Rationale*: `services/functions/lambda_handlers.py` has no database pool configured today. Performing self-service profile reads and updates via `getSupabaseClient(token)` inside `apps/web/src/features/profile/services/profile-service.ts` obeys existing database portability boundaries and is protected by PostgreSQL RLS (`USING` and `WITH CHECK` verifying `user_id = public.firebase_uid() OR parent_id = public.firebase_uid()`).
   - *Migration note*: Updating `UPDATE` RLS policies to include explicit `WITH CHECK` ensures a user cannot reassign `user_id` or `parent_id` to another account.

3. **Auto-provision `SELF` profile idempotently on sign-in**
   - *Rationale*: Existing Firebase users and newly signed-up users may not yet have a row in `public.profiles`. When `ProfileProvider` detects no `SELF` row for the signed-in user, it inserts one with sensible defaults (`full_name` from Firebase `displayName` or email local-part, `avatar_url` from Firebase `photoURL`, `unit_system = 'METRIC'`, `theme_preference = 'SYSTEM'`) using conflict-safe handling on the partial unique index.

4. **Shared `getAvatarInitials()` + `<UserAvatar />` component**
   - *Rationale*: Eliminates duplicated `getInitials()` implementations in `app-shell.tsx` and `profile-switcher.tsx`. `<UserAvatar />` renders a circular `<img>` when `avatarUrl` is set and falls back to initials on missing URL or `onError`.

5. **Hybrid Theme Sync (`ProfileProvider` + `localStorage`)**
   - *Rationale*: Reading `localStorage.getItem('aia.theme')` prevents theme flash before Firebase Auth resolves. Once authenticated and the profile loads, the saved `theme_preference` (`LIGHT` / `DARK` / `SYSTEM`) becomes authoritative and updates both `document.documentElement` and `localStorage`. When `ThemeToggle` or the Settings selector changes the theme, it applies optimistically to DOM + `localStorage`, then persists to Supabase.

6. **Mobile-First `/settings` Layout & Shared Sub-Tabs**
   - *Rationale*: Single-column card layout (`max-w-2xl mx-auto`, matching `/settings/security`) with minimum 44px touch targets (`min-h-11`), zero horizontal overflow on 360px viewports, and clear British English copy.
   - *Information architecture*: Keep a single top-level `Settings` nav item in the top bar and mobile bottom bar. Render a shared `SettingsNavTabs` underline bar on both `/settings` (`Profile & Preferences`) and `/settings/security` (`Sign-in & Security`), and mirror those exact labels inside the header account dropdown menu. Keep the `/settings/security` route URL unchanged for backwards compatibility.

## Risks / Trade-offs

- **[Risk] Supabase unreachable or unconfigured in local/demo frontend tests** → Mitigation: `ProfileProvider` gracefully handles profile load/save errors, keeps `localStorage` theme functional, falls back to Firebase Auth `displayName` / `photoURL`, and surfaces non-blocking inline error feedback when saving on `/settings`.
- **[Risk] Race condition creating duplicate `SELF` profile from two tabs simultaneously** → Mitigation: Partial unique index `idx_profiles_unique_self_user` prevents duplicates at the database level; `profile-service.ts` handles conflict responses by re-fetching the existing row.
- **[Risk] `theme_preference = 'SYSTEM'` vs explicit `LIGHT`/`DARK` in `localStorage`** → Mitigation: Store `'system'`, `'light'`, or `'dark'` in `localStorage` (`aia.theme`) and resolve `'system'` via `window.matchMedia('(prefers-color-scheme: dark)')`. Existing `'light'`/`'dark'` values remain fully compatible.
- **[Risk] Architecture divergence from Lambda-for-mutations guideline** → Mitigation: Documented in `proposal.md`; all Supabase calls live exclusively inside `profile-service.ts`, making future migration to a Python Lambda endpoint a single-file swap.

## Migration Plan

1. Add migration `supabase/migrations/<timestamp>_add_profile_preferences.sql`:
   - `ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS unit_system ...`
   - `ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS theme_preference ...`
   - Partial unique index `idx_profiles_unique_self_user` on `public.profiles(user_id) WHERE relationship = 'SELF'`
   - `set_profiles_updated_at` trigger using a reusable `public.set_updated_at()` function
   - Recreate `Users can update own and dependent profiles` policy with explicit `WITH CHECK`
2. Verify idempotency via local Supabase (`db reset` / `db lint`) when Docker is available.
3. Rollback: drop the new trigger, index, and added columns if needed (none break existing queries because both columns have defaults).
