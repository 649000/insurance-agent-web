## 1. Shared Schemas (`packages/shared`)

- [x] 1.1 Update `signUpSchema` in `packages/shared/src/schemas/auth.ts` to add optional `nickname` (trimmed, max 50 chars) and require `confirmPassword` matching `password` (reusing the `passwordUpdateSchema` refine pattern, without adding any full legal name/NRIC/FIN field), and verify `pnpm --filter @insurance-agent/shared build` succeeds.

## 2. Backend & RLS

- [x] 2.1 Confirm no Supabase schema/RLS or Python Lambda changes are required (existing `user_id = auth.firebase_uid()` and `parent_id = auth.firebase_uid()` policies remain unchanged).

## 3. Frontend Auth Shell & Legal Layout (`apps/web`)

- [x] 3.1 Update `apps/web/src/components/app-shell.tsx` to bypass the authenticated shell on `/login`, `/signup`, `/forgot-password`, `/terms`, and `/privacy`, and verify `/` continues to bypass it.
- [x] 3.2 Create `AuthShell` (`apps/web/src/features/auth/components/auth-shell.tsx`) matching OpenDesign's brand lockup header and calm mobile-first full-page container, with support for the optional desktop split layout (`>= 980px`) on `/signup`.
- [x] 3.3 Create `PasswordInput` (`apps/web/src/features/auth/components/password-input.tsx`) wrapping `shadcn/ui` `Input` with an accessible Show/Hide toggle (`aria-pressed`, `aria-label`, `>= 44px` hit target).
- [x] 3.4 Update `GoogleSignInButton` (`apps/web/src/features/auth/components/google-sign-in-button.tsx`) to use the multi-colour Google `G` mark and accept a `label` prop (`Continue with Google` / `Sign up with Google`).

## 4. Auth Forms & Routes (`apps/web`)

- [x] 4.1 Update `SignInForm` and `apps/web/src/app/login/page.tsx` to use `AuthShell`, `PasswordInput`, OpenDesign heading/divider/card hierarchy, inline `Forgot password?` link, privacy footnote, and `Create an account` link while preserving MFA challenge and account collision flows.
- [x] 4.2 Update `SignUpForm`, `signUpWithEmail`, and `apps/web/src/app/signup/page.tsx` to use `AuthShell` with the desktop dark-surface 3-step overview aside (`>= 980px`), `Sign up with Google`, optional `Nickname` field (saved to Firebase `displayName` when provided), email, password + confirm password with `PasswordInput` (no full legal name field), and Terms/Privacy acknowledgement linking to `/terms` and `/privacy`.
- [x] 4.3 Restyle `ForgotPasswordForm` and `apps/web/src/app/forgot-password/page.tsx` inside `AuthShell` while preserving the existing anti-enumeration email-link reset flow.

## 5. Public Legal Pages (`apps/web`)

- [x] 5.1 Create `LegalPageLayout` (`apps/web/src/components/legal-page-layout.tsx`) with public header, effective date display (`DD MMM YYYY`), compact in-page anchor TOC, readable section styling, and public footer linking `/`, `/login`, `/signup`, `/privacy`, and `/terms`.
- [x] 5.2 Add `apps/web/src/app/terms/page.tsx` (Terms of Use) and `apps/web/src/app/privacy/page.tsx` (Privacy Policy) adapted from OpenDesign into British English (`en-SG`), removing preview-build disclaimers, explicitly stating Singapore PDPA compliance and no NRIC/FIN collection, and accurately describing isolated parent-owned family/child sub-profiles.

## 6. Automated Tests & Verification

- [x] 6.1 Update `apps/web/tests/auth/auth-schemas.test.ts` to cover `confirmPassword` required and mismatch rejection on `signUpSchema`.
- [x] 6.2 Update `apps/web/tests/auth/auth-components.test.tsx` to cover Show/Hide password toggles, `confirmPassword` validation, absence of full name/NRIC fields on sign-up, and `/terms` + `/privacy` links.
- [x] 6.3 Add `apps/web/tests/legal-pages.test.tsx` verifying `/terms` and `/privacy` render expected headings, effective dates, PDPA / no NRIC/FIN language, and zero preview-build copy.
- [x] 6.4 Update `apps/web/e2e/auth.spec.ts` for the new `confirmPassword` field and verify auth/legal routes render cleanly without authenticated shell chrome on mobile and desktop viewports.
- [x] 6.5 Run `pnpm --filter @insurance-agent/web test`, `pnpm --filter @insurance-agent/web build` (static export check), and `openspec status --change redesign-auth-and-legal-pages`.
