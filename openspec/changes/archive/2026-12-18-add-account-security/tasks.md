## 1. Domain Models & Shared Validation Schemas

- [x] 1.1 Add Zod v4 schemas (`reauthenticatePasswordSchema`, `changePasswordSchema`, `setPasswordSchema`, `changeEmailSchema`, `totpCodeSchema`) and TypeScript types to `packages/shared/src/schemas/auth.ts` and export them from `packages/shared/src/index.ts`; verify with `pnpm --filter @insurance-agent/shared typecheck`.

## 2. Backend & RLS Verification

- [x] 2.1 Confirm no Supabase schema or Python Lambda changes are needed (all mutations preserve the Firebase `uid` / `sub` claim used by `auth.firebase_uid()` RLS policies) and install `qrcode` + `@types/qrcode` in `apps/web` for client-side TOTP QR SVG rendering; verify `pnpm --filter @insurance-agent/web typecheck` passes.

## 3. Frontend Auth Service & MFA Sign-In Flow

- [x] 3.1 Extend `apps/web/src/features/auth/services/auth-service.ts` with `getAccountSecurityState`, `reauthenticateWithPassword`, `reauthenticateWithGoogle`, `updateUserPassword`, `setInitialPassword`, `requestEmailChange`, `linkGoogleAccount`, `unlinkGoogleAccount` (with `canUnlinkGoogle` lockout guard), `startTotpEnrollment`, `completeTotpEnrollment`, `disableTotpMfa`, and `resolveTotpSignIn`; verify unit tests for service guards and error mapping pass.
- [x] 3.2 Update `signInWithEmail`, `signInWithGooglePopup`, `useGoogleAuthFlow`, and `SignInForm` (`apps/web/src/features/auth/`) to detect `auth/multi-factor-auth-required` and render `MfaChallengeForm` prompting for the 6-digit authenticator code before redirecting home; verify with Vitest component tests.

## 4. Account Security Settings UI & Navigation

- [x] 4.1 Build reusable `ReauthDialog` (`apps/web/src/features/auth/components/reauth-dialog.tsx`) supporting password re-entry and Google popup re-authentication for sensitive actions; verify with Vitest component tests.
- [x] 4.2 Build Account Security sections (`PasswordManagementCard`, `EmailManagementCard`, `ConnectedAccountsCard` with Google link/unlink lockout guard, and `TwoFactorAuthCard` with TOTP QR/secret setup and disable flow) and compose them at `apps/web/src/app/settings/security/page.tsx` with mobile-first `min-h-11` touch targets and unauthenticated redirect to `/login`; verify `pnpm --filter @insurance-agent/web build` static export succeeds.
- [x] 4.3 Add a "Security" navigation link to `AuthHeaderControls` (`apps/web/src/features/auth/components/auth-header-controls.tsx`) for authenticated users; verify header renders link only when signed in.

## 5. Automated Tests & Quality Gates

- [x] 5.1 Add comprehensive Vitest + React Testing Library unit/component tests in `apps/web/tests/auth/` covering re-authentication, change/set password, verified email change, Google link/unlink lockout guard, TOTP enrollment/unenrollment, and 2FA sign-in challenge; verify `pnpm --filter @insurance-agent/web test` passes.
- [x] 5.2 Add Playwright E2E tests in `apps/web/e2e/account-security.spec.ts` (and run `pnpm --filter @insurance-agent/web lint` and `pnpm --filter @insurance-agent/web typecheck`) verifying the `/settings/security` flows hermetically against the Firebase Auth Emulator; verify all checks pass.
