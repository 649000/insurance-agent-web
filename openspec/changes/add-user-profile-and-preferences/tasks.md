## 1. Domain Models & Shared Utilities

- [x] 1.1 Add `UNIT_SYSTEMS`, `THEME_PREFERENCES`, `unitSystem`, `themePreference`, and `UpdatePersonalProfileSchema` to `packages/shared/src/schemas/profile.ts` (no NRIC/FIN fields), and verify TypeScript typecheck passes via `pnpm --filter @insurance-agent/shared typecheck`.
- [x] 1.2 Add `getAvatarInitials(name: string)` in `packages/shared/src/utils/avatar.ts` and export it from `packages/shared/src/index.ts`, verifying multi-word, single-word, whitespace, and empty-string cases.

## 2. Database Schema & RLS Migration

- [x] 2.1 Author an idempotent Supabase migration (`supabase/migrations/20261219181200_add_profile_preferences.sql`) adding `unit_system` (`METRIC`/`IMPERIAL`, default `'METRIC'`), `theme_preference` (`LIGHT`/`DARK`/`SYSTEM`, default `'SYSTEM'`), partial unique index `idx_profiles_unique_self_user` on `public.profiles(user_id) WHERE relationship = 'SELF'`, `updated_at` trigger, and explicit `WITH CHECK` on the `UPDATE` RLS policy; verify SQL syntax and idempotency (local `supabase db reset`/`lint` can be run in CI/Docker).

## 3. Frontend Profile Service, Context & Theme Sync

- [x] 3.1 Implement `apps/web/src/features/profile/services/profile-service.ts` to map DB rows to `Profile`, fetch or auto-provision the signed-in user's `SELF` profile (handling unique conflict by re-fetching), and update personal info and preferences via Supabase RLS.
- [x] 3.2 Implement `apps/web/src/features/profile/hooks/profile-context.tsx` (`ProfileProvider` and `useProfile`) wired into `apps/web/src/app/layout.tsx`, syncing the authenticated user's saved `themePreference` with `document.documentElement` and `localStorage` (`aia.theme`), and persisting optimistic theme changes back to Supabase.
- [x] 3.3 Update `apps/web/src/components/theme-toggle.tsx` to read/write theme preference through `useProfile()` when signed in while continuing to work seamlessly with `localStorage` when signed out.

## 4. Avatar Component & Settings UI

- [x] 4.1 Create reusable `apps/web/src/components/ui/user-avatar.tsx` that renders a circular photo when `avatarUrl` is valid and falls back to `getAvatarInitials()` on missing URL or image load error; update `app-shell.tsx` and `profile-switcher.tsx` to reuse it / `getAvatarInitials`.
- [x] 4.2 Create a shared `apps/web/src/components/settings-nav-tabs.tsx` underline sub-tab bar (`Profile & Preferences` → `/settings` | `Sign-in & Security` → `/settings/security`), wire it into both `/settings` and `/settings/security`, and update labels in `app-shell.tsx` (account menu) and `account-security-view.tsx` (`Sign-in & Security` heading).
- [x] 4.3 Build the mobile-first `/settings` page (`apps/web/src/app/settings/page.tsx`) and `apps/web/src/features/profile/components/profile-settings-view.tsx` containing personal info fields (Full Name, Preferred/Display Name, Date of Birth with `DD/MM/YYYY` display hint, Gender, Unit Preference: Metric vs Imperial), Theme Preference selector (`Light` / `Dark` / `System`), avatar preview, and inline British English validation feedback.

## 5. Automated Tests & Verification

- [x] 5.1 Add unit tests for `getAvatarInitials` and `UpdatePersonalProfileSchema` in `apps/web/tests/profile-utils.test.ts` (shared package has no separate test runner).
- [x] 5.2 Add Vitest + React Testing Library tests in `apps/web` covering `<UserAvatar />` fallback/error behavior, `profile-service.ts` auto-provisioning & updates (mocked Supabase client), theme persistence across sign-in/toggle, and the `/settings` form validation & submission flow.
- [x] 5.3 Run `pnpm --filter @insurance-agent/shared typecheck`, `pnpm --filter @insurance-agent/web typecheck`, `pnpm --filter @insurance-agent/web test`, and `pnpm --filter @insurance-agent/web build` (static export) and verify all pass.
