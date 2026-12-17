## Context

KiteCover SG is a static-exported Next.js 16 App Router SPA (`output: 'export'`) hosted on S3 + CloudFront with zero Next.js `/app/api/*` routes. Authentication is handled on the client via Firebase Auth Client SDK v13+ (`apps/web/src/lib/firebase.ts`), which already connects to the Firebase Auth Emulator (`http://127.0.0.1:9099`) when `NEXT_PUBLIC_USE_FIREBASE_EMULATORS=true`. Data reads use Supabase PostgREST with `auth.firebase_uid()` RLS policies (`supabase/migrations/20261122042435_init_schema.sql`), and mutations go through Python AWS Lambda functions behind an API Gateway Firebase JWT Authorizer.

See [proposal.md](./proposal.md) for motivation and PDPA verification.

## Goals / Non-Goals

**Goals:**
- Provide a clean, mobile-first authentication experience (`/login`, `/signup`, `/forgot-password`) and header session controls (`Verified` / `Not verified` badge + `Sign out`) compatible with Next.js static export.
- Isolate all `firebase/auth` SDK calls inside `apps/web/src/features/auth/services/auth-service.ts` so UI components remain testable and decoupled.
- Handle Google-to-email/password account collisions gracefully via `auth/account-exists-with-different-credential` and `GoogleAuthProvider.credentialFromError`, without relying on deprecated or enumeration-blocked `fetchSignInMethodsForEmail`.
- Support hermetic unit/component tests (Vitest + RTL with mocked auth service) and E2E tests (Playwright against Firebase Auth Emulator).

**Non-Goals:**
- Multi-Factor Authentication (2FA/TOTP/SMS) enrollment and challenge flows (planned as a separate follow-up change).
- Route-level server middleware protection (not supported with `output: 'export'`; client-side auth guard and RLS enforce access).
- Custom email templates or SMTP server provisioning (uses Firebase Auth built-in email delivery / Auth Emulator).

## Decisions

### 1. Client-Side Auth State & Static Export Routing
- **Decision**: Implement an `AuthProvider` (`"use client"`) wrapping `app/layout.tsx` children and header controls, exposing `{ user, loading, refreshUser, signOut }` via `useAuth()`. Dedicated static routes `/login`, `/signup`, and `/forgot-password` render mobile-first auth cards.
- **Rationale**: Next.js `output: 'export'` cannot run server middleware or `/app/api/*` routes. A lightweight client `AuthProvider` subscribing to `onIdTokenChanged` keeps the user's `emailVerified` status and Firebase ID token reactive across sign-in, sign-out, and token refreshes.
- **Alternatives Considered**: Embedding auth modals only on `/` — rejected because dedicated routes (`/login`, `/signup`, `/forgot-password`) are easier to bookmark, deep-link, and test independently.

### 2. Account Collision Linking Without `fetchSignInMethodsForEmail`
- **Decision**: Catch `FirebaseError` with code `auth/account-exists-with-different-credential` during `signInWithPopup(auth, googleProvider)`. Extract the pending credential via `GoogleAuthProvider.credentialFromError(error)` and the email from `error.customData?.email`. Store both in component state, prompt the user for their existing password, call `signInWithEmailAndPassword`, and immediately call `linkWithCredential(userCredential.user, pendingCredential)`.
- **Rationale**: Modern Firebase projects enable Email Enumeration Protection by default, which causes `fetchSignInMethodsForEmail` to return an empty array. Using `credentialFromError` + `linkWithCredential` works regardless of Email Enumeration Protection settings and guarantees a single Firebase UID.
- **Note**: In Firebase Console, "One account per email address" must remain enabled (the default) for `auth/account-exists-with-different-credential` to fire.

### 3. Live Email Verification Status Refresh
- **Decision**: Display a `Verified` (emerald) or `Not verified` (amber) `Badge` in the header/account bar whenever `user` is signed in. Provide a "Resend verification email" button (`sendEmailVerification`) and a "Refresh status" button (`user.reload()` + `getIdToken(true)`), plus an automatic `window` `focus` listener that calls `refreshUser()` when `user && !user.emailVerified`.
- **Rationale**: Firebase Auth does not push a WebSocket event when a user clicks the email verification link in another tab. Reloading on window focus and via an explicit refresh button makes the badge feel live without polling intervals.

### 4. Anti-Enumeration Password Reset
- **Decision**: In `requestPasswordReset(email)`, call `sendPasswordResetEmail(auth, email)` and catch `auth/user-not-found` (and `auth/invalid-email` if somehow bypassed), returning success with the same British English message: *"If an account exists for that email address, we have sent a password reset link."*
- **Rationale**: Prevents attackers from probing which email addresses are registered on KiteCover SG.

### 5. Mobile-First UI & Shared Validation
- **Decision**: Place Zod v4 schemas (`signUpSchema`, `signInSchema`, `passwordResetSchema`, `accountLinkSchema`) in `packages/shared/src/schemas/auth.ts` with `en-SG` messages and a minimum 8-character password rule. Build mobile-first forms (`min-h-11` / `44px+` touch targets, `w-full max-w-md mx-auto`, zero horizontal overflow) using Tailwind v4 and `shadcn/ui` primitives (`Button`, `Card`, `Badge`, `Input`, `Label`).
- **Rationale**: Enforces consistent validation across packages and meets `AGENTS.md` mobile-first and British English standards.

### 6. Supabase RLS Multi-Tenant & Dependent Family Access Alignment
- **Decision**: Existing RLS policies in `supabase/migrations/20261122042435_init_schema.sql` use `auth.firebase_uid()` (`request.jwt.claims ->> 'sub'`) to isolate `profiles` (`user_id = auth.firebase_uid()` or `parent_id = auth.firebase_uid()`) and `policies`. Because account collision linking preserves the existing email/password Firebase `uid`, all existing and future family/dependent RLS records remain bound to the same `sub` claim without data loss or orphaned rows.

## Risks / Trade-offs

- **Firebase Console "One account per email" setting** → If disabled or if "Link accounts that use the same email" is misconfigured, Firebase might auto-overwrite unverified email/password accounts instead of throwing `auth/account-exists-with-different-credential`. Document the required Firebase project setting ("Multiple accounts per email: disabled") in `tasks.md` / README notes and verify collision behavior in tests.
- **Static export auth flash** → On initial client hydration before `onIdTokenChanged` resolves, protected views could briefly flash unauthenticated state. Mitigation: `AuthProvider` exposes `loading: true` until the first `onIdTokenChanged` callback fires, allowing components to render a minimal skeleton/spinner cleanly.
