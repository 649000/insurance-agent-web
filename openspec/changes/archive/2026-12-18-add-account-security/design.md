## Context

KiteCover SG uses Firebase Auth Client SDK v13+ (`apps/web/src/lib/firebase.ts`) with a static Next.js 16 App Router export (`output: 'export'`, zero `/app/api/*` routes). Core authentication (`core-auth`) already provides `AuthProvider`, `auth-service.ts`, `/login`, `/signup`, and `/forgot-password`. See [proposal.md](./proposal.md) for motivation and PDPA verification.

## Goals / Non-Goals

**Goals:**
- Provide a dedicated, mobile-first Account Security page at `/settings/security` using `shadcn/ui` primitives and `44px+` (`min-h-11`) touch targets with zero horizontal overflow.
- Enforce recent re-authentication before sensitive mutations (password change/set, verified email change, TOTP 2FA enable/disable) via a reusable re-authentication modal/flow.
- Support TOTP 2FA enrollment (`TotpMultiFactorGenerator`), QR code + manual secret key display, 2FA unenrollment, and 2FA challenge resolution (`getMultiFactorResolver`) on both email/password and Google sign-in.
- Keep all `firebase/auth` SDK calls isolated in `apps/web/src/features/auth/services/auth-service.ts` so components remain unit-testable with Vitest + RTL.

**Non-Goals:**
- Account deletion (`deleteUser` + Supabase cascade cleanup) — deferred to a dedicated data-lifecycle change; however, the reusable re-authentication guard built here is designed to support it.
- SMS-based 2FA — TOTP authenticator apps (Google Authenticator, 1Password, Authy) are used to avoid SMS carrier delivery costs and SIM-swapping risks.
- Backend Lambda or Supabase schema changes — Firebase Auth manages credentials, linked providers, email verification, and TOTP MFA factors directly.

## Decisions

### 1. Reusable Recent Re-authentication Guard (`ReauthDialog`)
- **Decision**: Implement a `ReauthDialog` component and `reauthenticateWithPassword` / `reauthenticateWithGoogle` helpers in `auth-service.ts`. Sensitive actions on `/settings/security` either proactively prompt for re-authentication (when `auth.currentUser` metadata `lastSignInTime` is older than a short freshness window, e.g., 5 minutes, or when explicitly required such as disabling 2FA / changing password) OR seamlessly catch `auth/requires-recent-login` and open the prompt, then automatically retry the pending action upon success.
- **Rationale**: Protects users if a laptop is left unlocked, while supporting both password-based (`EmailAuthProvider.credential` + `reauthenticateWithCredential`) and Google-based (`GoogleAuthProvider` + `reauthenticateWithPopup`) accounts. If the user has both providers linked, let them choose password or Google popup.
- **Alternatives Considered**: Relying solely on `auth/requires-recent-login` from Firebase — rejected because Firebase's default recent-login window can be ~5–10 minutes and users expect an explicit confirmation prompt before sensitive security changes (especially turning on/off 2FA or changing a password).

### 2. Dual-Mode Password Management (Change vs. Set First-Time Password)
- **Decision**: Inspect `user.providerData` to check whether `password` (`EmailAuthProvider.PROVIDER_ID`) is already linked.
  - If `password` is present: render "Change Password", require recent re-authentication, and call `updatePassword(user, newPassword)`.
  - If `password` is absent (Google-only user): render "Set Password", require recent Google re-authentication, and call `linkWithCredential(user, EmailAuthProvider.credential(user.email, newPassword))`. After linking, call `refreshUser()` so `providerData` updates immediately.
- **Rationale**: `updatePassword` fails for Google-only accounts that have no password credential; `linkWithCredential` with `EmailAuthProvider.credential` attaches a password to the exact same Firebase UID, enabling login via either method.

### 3. Verified Email Address Change (`verifyBeforeUpdateEmail`)
- **Decision**: Use Firebase's `verifyBeforeUpdateEmail(user, newEmail)` after recent re-authentication, rather than legacy `updateEmail`. Display a clear British English notice that a confirmation link has been sent to the new address and the account email will only update once clicked.
- **Rationale**: `verifyBeforeUpdateEmail` enforces ownership verification of the new email before mutating the account (required by Firebase Email Enumeration Protection and `AGENTS.md` security standards).

### 4. Google Link / Unlink with Lockout Safety Guard
- **Decision**: Inspect `user.providerData` for `google.com` and `password`:
  - If `google.com` is not linked: show "Link Google account" button calling `linkWithPopup(user, googleProvider)` (handling `auth/credential-already-in-use` and `auth/popup-closed-by-user` gracefully).
  - If `google.com` is linked AND `password` is linked: allow "Unlink Google" calling `unlink(user, GoogleAuthProvider.PROVIDER_ID)`.
  - If `google.com` is linked AND `password` is NOT linked: disable the "Unlink Google" button and display an inline explanation that a password must be set first to prevent permanent lockout.
- **Rationale**: Enforces the safety lock in UI and service layer (`canUnlinkGoogle(user)` guard) so a user can never orphan their account with zero sign-in methods.

### 5. TOTP 2FA Enrollment, QR Rendering, and Sign-In Challenge
- **Decision**:
  - **Enrollment**: Call `multiFactor(user).getSession()` -> `TotpMultiFactorGenerator.generateSecret(session)`. Generate the `otpauth://` URI via `totpSecret.generateQrCodeUrl(user.email, 'KiteCover SG')`, render a scannable QR code in the browser using `qrcode` (lightweight SVG/DataURL generator, no server calls) alongside the copyable `totpSecret.secretKey` manual key, and verify the user's 6-digit code via `TotpMultiFactorGenerator.assertionForEnrollment(totpSecret, code)` + `multiFactor(user).enroll(assertion, 'Authenticator app')`.
  - **Sign-In Challenge**: Update `signInWithEmail` and `signInWithGooglePopup` in `auth-service.ts` to catch `auth/multi-factor-auth-required`, extract `getMultiFactorResolver(auth, error)`, and return `{ status: 'mfa-required', resolver }`. `SignInForm` renders an `MfaChallengeForm` prompting for the 6-digit code and resolves sign-in via `TotpMultiFactorGenerator.assertionForSignIn(hint.uid, code)` + `resolver.resolveSignIn(assertion)`.
  - **Unenrollment**: Require recent re-authentication, then call `multiFactor(user).unenroll(enrolledFactor)`.
- **Rationale**: Keeps TOTP secrets client-side/Firebase-managed with zero custom backend storage and works with standard authenticator apps (Google Authenticator, 1Password). Note: Firebase Auth requires `emailVerified === true` before enrolling MFA; if the user's email is unverified, display an inline prompt directing them to verify their email first.
- **Alternatives Considered**: Generating QR codes via an external image URL API — rejected for privacy/security (never send a TOTP secret to a third-party server).

### 6. Mobile-First Layout & Supabase RLS Alignment
- **Decision**: Structure `/settings/security` as a vertical stack of focused `Card` sections (`max-w-2xl mx-auto space-y-6`) with full-width (`w-full sm:w-auto`) `min-h-11` buttons, `inputMode="numeric"` and `autoComplete="one-time-code"` for 6-digit TOTP inputs, and a client-side auth guard redirecting unauthenticated visitors to `/login`.
- **RLS Multi-Tenant & Dependent Family Access**: Existing Supabase RLS policies in `supabase/migrations/20261122042435_init_schema.sql` isolate `profiles` (`user_id = auth.firebase_uid()` or `parent_id = auth.firebase_uid()`) and `policies` using the Firebase JWT `sub` claim. Because password linking/updating, `verifyBeforeUpdateEmail`, Google link/unlink, and TOTP MFA enrollment/unenrollment all mutate credentials on the **same** Firebase `uid`, all multi-tenant and dependent family RLS bindings remain intact with zero migration changes.

## Risks / Trade-offs

- **Firebase Auth Emulator TOTP support & `emailVerified` requirement** → Firebase Auth requires `user.emailVerified === true` to enroll a second factor (`auth/unverified-email`). Mitigation: surface a clear UI notice + "Resend verification email" action in the 2FA card when `!emailVerified`.
- **TOTP clock skew** → User devices with drifted clocks may fail 6-digit verification. Mitigation: display a helpful hint in British English ("Ensure your device's time is set to automatic if the code is rejected.").
- **Google popup blocked during re-auth or linking** → Browser popup blockers can block `reauthenticateWithPopup` or `linkWithPopup`. Mitigation: catch `auth/popup-blocked` and show a clear instruction to allow popups.
