## Why

Authenticated users currently land in an application shell with a `/settings` navigation link that has no page, no persisted personal profile record, and a theme toggle backed only by browser `localStorage`. Adding a dedicated user profile and preferences feature gives each account a single, RLS-protected personal profile record with personal details, unit preferences, automatic circular initials avatar fallback, and cross-session theme preference synced per account.

## What Changes

- **Database & RLS (`supabase/migrations/`)**:
  - Extend the existing `public.profiles` table with `unit_system` (`METRIC` | `IMPERIAL`, default `'METRIC'`) and `theme_preference` (`LIGHT` | `DARK` | `SYSTEM`, default `'SYSTEM'`).
  - Add a partial unique index ensuring each Firebase user ID (`user_id`) has at most one primary (`relationship = 'SELF'`) profile record.
  - Add an `updated_at` trigger on `public.profiles` so modification timestamps remain accurate on every update.
  - Tighten `profiles` RLS policies with explicit `WITH CHECK` clauses on `UPDATE` so ownership (`user_id` / `parent_id`) cannot be reassigned to another user.
- **Shared Types & Utilities (`packages/shared`)**:
  - Extend `ProfileSchema` with `unitSystem` and `themePreference`, plus add `UNIT_SYSTEMS`, `THEME_PREFERENCES`, and `UpdatePersonalProfileSchema` for client-side boundary validation.
  - Add a shared `getAvatarInitials(name)` utility (replacing duplicated inline helpers in `app-shell.tsx` and `profile-switcher.tsx`) that produces circular initials (e.g., `"JD"` for `"John Doe"`).
- **Frontend UI & Services (`apps/web`)**:
  - Add a dedicated `/settings` route (`apps/web/src/app/settings/page.tsx`) titled **Profile & Preferences** with a shared **Settings** sub-tab bar (`Profile & Preferences` | `Sign-in & Security`) rendered across both `/settings` and `/settings/security`.
  - Rename the user-facing label of `/settings/security` from `Account Security` / `Security` to **Sign-in & Security** in the sub-tabs, account dropdown menu, and page heading (URL `/settings/security` unchanged for backwards compatibility).
  - Add a `profile` feature slice (`apps/web/src/features/profile/`) containing:
    - Supabase-backed `profile-service.ts` for fetching, auto-provisioning, and updating the authenticated user's `SELF` profile (isolated per DB portability guidelines).
    - `profile-context.tsx` (`ProfileProvider` / `useProfile`) that loads the signed-in user's profile, syncs their saved `themePreference` with the document root and `localStorage` (`aia.theme`), and updates the account menu avatar/name.
    - Personal info form (Full Name, Display / Preferred Name, Date of Birth displayed as `DD/MM/YYYY`, Gender, Unit System preference: Metric vs Imperial).
    - Theme preference selector (Light, Dark, System) synced with the header `ThemeToggle`.
  - Add a reusable `<UserAvatar />` component (`apps/web/src/components/ui/user-avatar.tsx`) rendering the user's photo when `avatarUrl` is valid or circular initials fallback otherwise.
  - Update `app-shell.tsx` and `theme-toggle.tsx` to consume `useProfile()` and `<UserAvatar />`.
- **PDPA Compliance Verification**:
  - Strictly **no NRIC/FIN fields** are added to the database schema, Zod schemas, forms, or API payloads. Only non-sensitive profile metadata (name, optional date of birth, optional gender, unit preference, theme preference, optional avatar URL) is stored, keyed by UUID and Firebase Auth UID (`user_id`).

## Capabilities

### New Capabilities
- `user-profile`: Personal profile record (`SELF`) linked to the authenticated user's ID, personal info management (display/full name, date of birth, gender, unit system preference), circular initials avatar fallback, and per-account theme preference persisted across sessions.

### Modified Capabilities
- (none)

## Impact

- **Shared types (`packages/shared`)**: `src/schemas/profile.ts`, new `src/utils/avatar.ts`, `src/index.ts`.
- **Supabase RLS (`supabase/migrations`)**: New idempotent migration altering `public.profiles`, adding partial unique index, `updated_at` trigger, and `WITH CHECK` on the update policy.
- **Python backend (`services/functions`)**: No changes required in this iteration. `lambda_handlers.py` currently handles stateless calculation and S3 presigned URL generation without a database connection pool; profile reads and self-service updates use Supabase PostgREST directly under strict RLS, isolated inside `apps/web/src/features/profile/services/profile-service.ts` so they can move behind a Lambda endpoint later without changing UI components.
- **Frontend UI (`apps/web`)**: New `/settings` page, `src/features/profile/*`, `src/components/ui/user-avatar.tsx`, and updates to `layout.tsx`, `app-shell.tsx`, `theme-toggle.tsx`, and `profile-switcher.tsx`.
- **Tests**: Unit/component tests in `packages/shared` and `apps/web` (Vitest + React Testing Library) covering Zod validation, `getAvatarInitials`, `<UserAvatar />`, profile service/context, theme persistence, and the `/settings` form.
