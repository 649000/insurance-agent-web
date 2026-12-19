## Why

The existing `/login`, `/signup`, and `/forgot-password` pages still render inside the authenticated `AppShell` (showing the logged-in sidebar and mobile bottom tab bar) and do not match the calmer OpenDesign authentication layout and flow. In addition, the sign-up flow references Terms of Use and Privacy Policy pages that do not yet exist in the app.

## What Changes

- **Dedicated Auth Shell (mobile-first)**: Bypass the authenticated `AppShell` on `/login`, `/signup`, and `/forgot-password` in favour of a clean full-page auth layout featuring the brand lockup header and centred card content, eliminating the logged-in sidebar and mobile bottom navigation for unauthenticated visitors.
- **Redesigned Sign-In (`/login`)**: Adopt the OpenDesign card layout with the multi-colour Google provider mark (`Continue with Google`), email/password fields with a Show/Hide password toggle, inline `Forgot password?` link, privacy footnote, and link to `/signup`. Preserve existing Firebase Auth flows including TOTP MFA challenge and Google/email account collision linking.
- **Redesigned Sign-Up (`/signup`)**: Adopt the OpenDesign responsive layout — single card on mobile, two-column split on desktop (`>= 980px`) pairing a dark-surface 3-step overview panel with the sign-up card. Include `Sign up with Google`, email, password, and **confirm password** (with Show/Hide toggles), plus a Terms of Use and Privacy Policy acknowledgement linking to `/terms` and `/privacy`.
  - **Privacy-first identity choice**: Replace OpenDesign's mandatory full legal name field with an **optional `Nickname`** field (used to label the user's own profile; stored in Firebase `displayName` when provided, with neutral user icon or email-initial fallback if left blank). No legal name or NRIC/FIN is ever required.
  - **Social auth scope**: Google only for this change (Apple and Facebook from the OpenDesign prototype are out of scope).
- **Restyled Forgot Password (`/forgot-password`)**: Place the form inside the dedicated Auth Shell matching OpenDesign styling while **preserving** the existing anti-enumeration email-link reset flow (does NOT adopt OpenDesign's local mock 2-step in-page reset).
- **New Legal Pages (`/terms` and `/privacy`)**: Add static, mobile-first public pages adapted from OpenDesign's legal layout in British English (`en-SG`), with accurate copy for Singapore PDPA compliance (no NRIC/FIN collection), isolated family/child sub-profiles owned by the parent account, and real cloud backend processing (removing prototype "preview build" notices).

## Capabilities

### New Capabilities
- `legal-pages`: Public, mobile-first Terms of Use (`/terms`) and Privacy Policy (`/privacy`) pages written in plain British English (`en-SG`) reflecting PDPA compliance, no NRIC/FIN collection, and parent-owned family profile isolation.

### Modified Capabilities
- `core-auth`: Update sign-up validation to require password confirmation without collecting a full legal name, add accessible Show/Hide password toggles on sign-in and sign-up forms, adopt the dedicated unauthenticated auth layout (bypassing `AppShell`) including the desktop split sign-up layout, and link sign-up to `/terms` and `/privacy`. Existing Google-only OAuth, MFA challenge, account collision linking, email verification, anti-enumeration password reset, and sign-out requirements remain intact.

## Impact

- **Shared types (`packages/shared`)**: Update `signUpSchema` in `packages/shared/src/schemas/auth.ts` to validate optional `nickname` (trimmed, max 50 chars) and `confirmPassword` matching `password` (reusing the `passwordUpdateSchema` pattern). No legal name or NRIC/FIN field is added.
- **Supabase RLS**: No database or RLS policy changes required.
- **Python backend**: No backend Lambda or API Gateway changes required.
- **Frontend UI (`apps/web`)**:
  - Update `apps/web/src/components/app-shell.tsx` to bypass the authenticated shell on `/login`, `/signup`, `/forgot-password`, `/terms`, and `/privacy`.
  - Add a shared `AuthShell` component and update `SignInForm`, `SignUpForm`, `ForgotPasswordForm`, and `GoogleSignInButton`.
  - Add `apps/web/src/app/terms/page.tsx` and `apps/web/src/app/privacy/page.tsx` with clean public header/footer and section navigation.
  - Update unit tests (`apps/web/tests/auth/*`) and Playwright E2E tests (`apps/web/e2e/auth.spec.ts`) for the new `confirmPassword` field, toggles, layout, and legal links.
- **PDPA Compliance Verification**: Confirmed — **zero** NRIC/FIN fields, columns, or inputs are introduced. Full legal name collection is explicitly excluded from sign-up to minimise personal data collected.
