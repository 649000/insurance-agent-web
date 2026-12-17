## 1. Domain Models & Shared Validation (`@insurance-agent/shared`)

- [x] 1.1 Create `packages/shared/src/schemas/auth.ts` with Zod v4 schemas (`signUpSchema`, `signInSchema`, `passwordResetSchema`, `accountLinkSchema`) enforcing valid email format, minimum 8-character passwords, and British English (`en-SG`) validation messages, and export them from `packages/shared/src/index.ts`; verify with `pnpm --filter @insurance-agent/shared typecheck`.

## 2. API/Pydantic Schemas & Backend/RLS Verification

- [x] 2.1 Verify no Python Lambda or Supabase RLS schema changes are required for core Firebase Auth flows, confirming `supabase/migrations/20261122042435_init_schema.sql` (`auth.firebase_uid()`) remains compatible with unified email/password and linked Google UIDs.

## 3. Frontend Auth Service & Context (`apps/web`)

- [x] 3.1 Add `shadcn/ui` primitives (`Input`, `Label`, `Alert`) in `apps/web/src/components/ui/` following Tailwind CSS v4 tokens and mobile-first touch target sizing (`min-h-11`); verify with `pnpm --filter @insurance-agent/web typecheck`.
- [x] 3.2 Implement `apps/web/src/features/auth/services/auth-service.ts` wrapping `firebase/auth` (`signUpWithEmail`, `signInWithEmail`, `signInWithGooglePopup`, `linkGoogleWithPassword`, `resendVerificationEmail`, `reloadCurrentUser`, `requestPasswordReset` with anti-enumeration handling, and `signOutUser`), including structured collision detection for `auth/account-exists-with-different-credential` via `GoogleAuthProvider.credentialFromError`; verify with `pnpm --filter @insurance-agent/web typecheck`.
- [x] 3.3 Implement `apps/web/src/features/auth/hooks/auth-context.tsx` (`AuthProvider` and `useAuth`) subscribing to `onIdTokenChanged` and window focus events for live `emailVerified` status updates; verify with `pnpm --filter @insurance-agent/web typecheck`.

## 4. Frontend Auth UI & Routes (`apps/web`)

- [x] 4.1 Build mobile-first auth components in `apps/web/src/features/auth/components/`: `EmailVerificationBadge` (live `Verified` / `Not verified` badge + resend & refresh actions), `AccountCollisionForm` (prompts for existing password and links pending Google credential), `SignInForm`, `SignUpForm`, and `ForgotPasswordForm`; verify zero horizontal overflow on mobile viewports.
- [x] 4.2 Create static-export-compatible App Router pages (`apps/web/src/app/login/page.tsx`, `apps/web/src/app/signup/page.tsx`, `apps/web/src/app/forgot-password/page.tsx`) and update `apps/web/src/app/layout.tsx` to wrap children in `AuthProvider` and render header session controls (`EmailVerificationBadge`, Sign In / Sign Out button); verify `pnpm --filter @insurance-agent/web build` succeeds with `output: 'export'`.

## 5. Automated Tests & Verification

- [x] 5.1 Add unit tests for `@insurance-agent/shared` auth Zod schemas (valid inputs, `< 8` char password rejection, invalid email rejection) and verify `pnpm --filter @insurance-agent/shared test` (or `pnpm test`) passes.
- [x] 5.2 Add Vitest + React Testing Library tests in `apps/web/tests/auth/` covering `auth-service.ts` (including Google collision linking and anti-enumeration password reset), `EmailVerificationBadge` live status transitions, `SignInForm`, `SignUpForm`, `ForgotPasswordForm`, and `Sign out`; verify `pnpm --filter @insurance-agent/web test` passes.
- [x] 5.3 Add Playwright E2E tests in `apps/web/e2e/auth.spec.ts` verifying mobile-first layout (no horizontal scroll), sign-up/sign-in validation, anti-enumeration password reset flow, and verification badge/sign-out UI; verify `pnpm lint`, `pnpm typecheck`, `pnpm test`, and `pnpm build` all pass.
