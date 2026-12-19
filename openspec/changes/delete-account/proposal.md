## Why

Under Singapore PDPA principles and good account hygiene, users must be able to permanently delete their account and all associated personal data directly inside the app. Today there is no self-service account deletion flow in **Settings → Sign-in & Security**.

## What Changes

- **Frontend Data & Auth Deletion Services (`apps/web`)**:
  - Add `deleteAllUserData(userId, firebaseToken)` in `apps/web/src/features/profile/services/profile-service.ts` to remove all `public.policies` and `public.profiles` rows (including family/dependent profiles and archived profiles) owned by the authenticated user via RLS.
  - Add `deleteCurrentAccount(user)` in `apps/web/src/features/auth/services/auth-service.ts` wrapping Firebase Auth `deleteUser(user)` with friendly error mapping (including `auth/requires-recent-login`).
- **UI (`apps/web`)**:
  - Add a **Delete account** card (`apps/web/src/features/auth/components/delete-account-card.tsx`) at the bottom of **Settings → Sign-in & Security** (`/settings/security`).
  - Require explicit confirmation (typing `DELETE` inside a modal dialog) **and** re-authentication via the existing `<ReauthDialog />` before deleting any database rows or the Firebase Auth user.
  - Order of operations: re-authenticate → delete Supabase user data (`policies` & `profiles`) → delete Firebase Auth user → redirect to `/`. If the Supabase deletion fails, abort before deleting the Firebase account so the user is not locked out of retrying.
- **S3 Document Cleanup Note**:
  - Documented as a tracked follow-up for when policy document upload/storage is wired end-to-end (`services/functions/lambda_handlers.py` currently has no delete-prefix handler).
- **PDPA Compliance Verification**:
  - No NRIC/FIN fields are collected or logged. Deleting the account permanently removes the user's profile, family profiles, policies, and Firebase Auth identity.

## Capabilities

### New Capabilities
- `account-deletion`: Self-service permanent account deletion with explicit confirmation, re-authentication, deletion of all Supabase profile/family/policy records owned by the user, and removal of the Firebase Auth account.

### Modified Capabilities
- (none)

## Impact

- **Shared types (`packages/shared`)**: None required.
- **Supabase RLS (`supabase/migrations`)**: No migration required (existing `DELETE` RLS policies on `public.profiles` and `public.policies` cover deleting own and dependent rows).
- **Python backend (`services/functions`)**: No changes in this iteration (S3 prefix cleanup noted as a follow-up).
- **Frontend UI (`apps/web`)**: `auth-service.ts`, `profile-service.ts`, new `delete-account-card.tsx`, `account-security-view.tsx`.
- **Tests**: Unit & component tests in `apps/web/tests/auth/delete-account.test.tsx` and `apps/web/tests/profile-service.test.ts`.
