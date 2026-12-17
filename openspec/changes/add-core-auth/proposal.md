## Why

Users currently have no way to authenticate into KiteCover SG, manage their session, or access protected portfolio data. Implementing core authentication with Firebase Auth establishes the identity foundation required for multi-tenant Supabase RLS, Google sign-in with safe account collision handling, email verification, and self-service password recovery.

## What Changes

- Add Email & Password sign-up and sign-in with Zod v4 validation (minimum 8-character password, valid email format) and British English (`en-SG`) error copy.
- Add one-click "Sign in with Google" popup authentication.
- Add account collision handling when a user with an existing email/password account signs in with Google (`auth/account-exists-with-different-credential`): prompt for their existing password, sign in, and link the pending Google `OAuthCredential` via `linkWithCredential`.
- Add email verification flow: automatically send a verification email on sign-up, provide a resend verification action and status refresh, and display a live `Verified` / `Not verified` status badge in the UI.
- Add self-service password reset by email (`sendPasswordResetEmail`) with anti-enumeration messaging that never reveals whether an email exists in the system.
- Add instant Sign Out (`signOut`) that clears the Firebase session and auth context state.
- Add a global AuthProvider/context and mobile-first auth UI routes/components (`/login`, `/signup`, `/forgot-password`, and header account status / sign-out controls) compatible with Next.js static export (`output: 'export'`).

## Capabilities

### New Capabilities
- `core-auth`: Email/password sign-up and sign-in, Google popup sign-in, email/password-to-Google account collision linking, email verification with live status badge, anti-enumeration password reset, and instant sign-out.

### Modified Capabilities
<!-- None. No existing spec-level requirements are changing. -->

## Impact

- **Shared types (`packages/shared`)**: Add Zod v4 auth validation schemas (`signUpSchema`, `signInSchema`, `passwordResetSchema`, `accountLinkPasswordSchema`) and TypeScript types.
- **Frontend UI (`apps/web`)**:
  - `src/features/auth/` (auth service wrapping `firebase/auth`, `AuthProvider` context & `useAuth` hook, auth forms, collision-linking modal/form, email verification status badge).
  - `src/app/` routes (`/login`, `/signup`, `/forgot-password`) and `layout.tsx` header integration (live verification badge & sign-out button).
  - `src/components/ui/` primitives (e.g., `input`, `label`, `alert` as needed).
- **Supabase RLS (`supabase/`)**: No schema or RLS migration changes in this change; existing `auth.firebase_uid()` RLS pattern remains unchanged and ready for authenticated JWTs.
- **Python backend (`services/functions`)**: No backend Lambda changes required; core auth flows execute directly against Firebase Auth Client SDK v13+ (and Firebase Auth Emulator in tests).
- **PDPA Compliance**: Verified — authentication collects only email address and password/Google OAuth identity. No NRIC, FIN, or government ID fields are collected, stored, or logged.
