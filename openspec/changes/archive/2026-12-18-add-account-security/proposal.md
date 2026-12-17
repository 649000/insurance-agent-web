## Why

Authenticated users in KiteCover SG currently have no way to manage their account security posture after signing up — they cannot change or set a password, update their email address, link or unlink Google sign-in, or protect their family's insurance portfolio with Two-Factor Authentication (2FA). Adding self-service account security controls with recent re-authentication and TOTP 2FA fulfils `AGENTS.md` mandatory 2FA requirements and protects sensitive financial records if a device is left unlocked.

## What Changes

- Add an Account Security settings page (`/settings/security`) accessible from the authenticated header navigation.
- Add **Recent Re-authentication** guard (`reauthenticateWithCredential` for email/password or `reauthenticateWithPopup` for Google) before sensitive operations (changing/setting password, changing email, enabling/disabling 2FA, or future account deletion), handling both proactive verification and `auth/requires-recent-login` errors.
- Add **Change or Set Password**:
  - Users with an existing `password` provider can update their password (`updatePassword`) after recent re-authentication.
  - Users who registered exclusively via Google (`google.com`) can set a password for the first time (`linkWithCredential` with `EmailAuthProvider.credential`), enabling dual sign-in via either email/password or Google.
- Add **Change Email Address**: send a verification email to the new address (`verifyBeforeUpdateEmail`) after recent re-authentication so the change only takes effect once ownership is confirmed.
- Add **Link or Unlink Google**:
  - Users can link their Google account (`linkWithPopup`) or unlink it (`unlink`) from the security settings page.
  - Safety lock: prevent unlinking Google if the user does not have a `password` provider linked, avoiding permanent account lockout.
- Add **Two-Factor Authentication (2FA / TOTP Authenticator App)**:
  - Generate a TOTP secret setup key (`TotpMultiFactorGenerator.generateSecret`) and display both a scannable QR code / `otpauth://` URI and a copyable manual secret key for apps like Google Authenticator or 1Password.
  - Verify the 6-digit TOTP code (`TotpMultiFactorGenerator.assertionForEnrollment` + `multiFactor(user).enroll`) before enabling 2FA.
  - Prompt for the 6-digit authenticator code during future sign-ins (both email/password and Google) when Firebase returns `auth/multi-factor-auth-required` (`getMultiFactorResolver` + `TotpMultiFactorGenerator.assertionForSignIn`).
  - Allow turning off 2FA (`multiFactor(user).unenroll`) with recent password/re-authentication confirmation.

## Capabilities

### New Capabilities
- `account-security`: Self-service account security management at `/settings/security` covering recent re-authentication, changing or setting a password, verified email address updates, linking/unlinking Google with lockout prevention, and TOTP 2FA enrollment and unenrollment.

### Modified Capabilities
- `core-auth`: Extend email/password and Google sign-in flows to handle `auth/multi-factor-auth-required` challenges using a 6-digit TOTP authenticator code, and add a navigation link to Account Security in the authenticated header.

## Impact

- **Shared types (`packages/shared`)**: Add Zod v4 schemas (`changePasswordSchema`, `setPasswordSchema`, `changeEmailSchema`, `totpCodeSchema`, `reauthenticatePasswordSchema`) in `packages/shared/src/schemas/auth.ts`.
- **Frontend UI (`apps/web`)**:
  - `src/features/auth/services/auth-service.ts`: Add re-authentication, password update/link, verified email update, Google link/unlink, TOTP enrollment/unenrollment, and MFA sign-in resolver helpers.
  - `src/features/auth/components/`: Add account security sections, re-authentication dialog/prompt, TOTP setup & QR/secret display, MFA sign-in challenge form, and update `SignInForm` / `useGoogleAuthFlow` / `AuthHeaderControls`.
  - `src/app/settings/security/page.tsx`: New mobile-first static route for Account Security.
  - New lightweight client-side QR rendering dependency (or SVG QR encoder) if needed for TOTP `otpauth://` URI display (evaluated in `design.md`).
- **Supabase RLS (`supabase/`)**: No schema or RLS migration changes required; all account mutations preserve the user's existing Firebase `uid` (`sub` claim), keeping `profiles` and `policies` RLS bindings intact.
- **Python backend (`services/functions`)**: No backend Lambda changes required; all operations execute via Firebase Auth Client SDK v13+ and are verified against the Firebase Auth Emulator.
- **PDPA Compliance**: Verified — collects only email address, password, OAuth provider state, and TOTP authenticator factor metadata. No NRIC, FIN, or government ID fields are collected, stored, or logged.
