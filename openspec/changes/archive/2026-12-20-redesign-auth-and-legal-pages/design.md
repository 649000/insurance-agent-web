## Context

See `proposal.md` for motivation and scope. Currently:
- `/login`, `/signup`, and `/forgot-password` render inside `AppShell` (`apps/web/src/components/app-shell.tsx`), which only bypasses `/`.
- `SignInForm` and `SignUpForm` use basic `shadcn/ui` cards, monochrome Google SVG, no Show/Hide password toggle, and `signUpSchema` lacks `confirmPassword`.
- OpenDesign (`brand-design-md-coverly-working-name-7f5246`) defines dedicated auth layouts (`index.html?auth=login|signup`, `styles/app.css`) and legal pages (`terms.html`, `privacy.html`, `styles/pages.css`), but its prototype uses browser-local storage, Apple/Facebook mocks, a mandatory Full Name field, and a 2-step in-page password reset.
- Our app uses real Firebase Auth (`core-auth` spec), static export (`output: 'export'`), Tailwind CSS v4 design tokens (`apps/web/src/app/globals.css`), and British English (`en-SG`) conventions.

## Goals / Non-Goals

**Goals:**
- Provide a calm, mobile-first `AuthShell` matching OpenDesign's visual hierarchy for `/login`, `/signup`, and `/forgot-password`.
- Preserve all existing Firebase Auth security guarantees (anti-enumeration password reset, TOTP MFA challenge, Google/email account collision linking).
- Keep sign-up privacy-minimal: optional nickname + email + password + confirm password only (no legal name or NRIC/FIN).
- Deliver static, accessible, mobile-first `/terms` and `/privacy` pages aligned with Singapore PDPA and our family-profile isolation model.

**Non-Goals:**
- Apple or Facebook OAuth providers (deferred; Google only).
- Mandatory full legal name or unique `@username` handle on sign-up.
- Theme toggle infrastructure if not already present across the app (keep clean light-first design tokens matching the landing page).
- Backend Lambda, Terraform, or Supabase schema/RLS changes.

## Decisions

1. **Bypass `AppShell` on auth and legal routes**
   - *Choice*: Extend `AppShell` bypass check from `pathname === '/'` to include `/login`, `/signup`, `/forgot-password`, `/terms`, and `/privacy`.
   - *Why*: Unauthenticated visitors on mobile should not see the 4-tab authenticated bottom navigation bar or empty sidebar. Keeps root `layout.tsx` clean for static export.
   - *Alternative considered*: Route groups (`(auth)`, `(public)`, `(app)`). Deferred to avoid moving existing files and churning imports unnecessarily.

2. **Keep dedicated static routes (`/login`, `/signup`, `/forgot-password`) instead of `/?auth=login`**
   - *Choice*: Retain App Router pages and wrap them in a shared `AuthShell` component.
   - *Why*: Static export (`output: 'export'`) and deep links from emails/landing page work cleanly without client-side query-param routing flash.

3. **Shared `PasswordInput` component with accessible Show/Hide toggle**
   - *Choice*: Extract a small `PasswordInput` wrapper over `shadcn/ui` `Input` with a `>= 44px` hit-target toggle button (`aria-pressed`, `aria-label="Show password"` / `"Hide password"`).
   - *Why*: Reused across Sign In (`password`) and Sign Up (`password`, `confirmPassword`) with consistent keyboard/screen-reader accessibility and zero duplication.

4. **Replace Full Name with optional `Nickname`; require `confirmPassword` in `signUpSchema`**
   - *Choice*: Update `signUpSchema` in `@insurance-agent/shared` to validate optional `nickname` (trimmed, max 50 chars) and `confirmPassword` matching `password` (reusing the `refine` pattern from `passwordUpdateSchema`). Label it `Nickname (optional)` with helper text *"Used to label your own profile. You can add family members later."* Save non-empty nickname via Firebase Auth `updateProfile(user, { displayName })`.
   - *Why*: Privacy-conscious data minimisation for a private insurance tracker — no legal name required, no confusing "account vs first profile" jargon, and no uniqueness checks needed. If skipped, profile icons fall back cleanly to a neutral icon or email initial.

5. **Preserve anti-enumeration email-link reset on `/forgot-password`**
   - *Choice*: Restyle `ForgotPasswordForm` inside `AuthShell`, keeping `requestPasswordReset` unchanged.
   - *Why*: OpenDesign's 2-step email -> new-password flow is a local mock that leaks account existence and cannot safely reset credentials in Firebase Auth.

6. **Multi-colour Google mark on `GoogleSignInButton`**
   - *Choice*: Update `GoogleSignInButton` to accept a `label` prop (e.g., `Continue with Google` on sign-in, `Sign up with Google` on sign-up) and render the standard multi-colour Google `G` SVG mark with left/balanced alignment matching OpenDesign's provider button styling.

7. **Adapt OpenDesign `/terms` and `/privacy` copy for Singapore PDPA & family isolation**
   - *Choice*: Build a shared `LegalPageLayout` (public header, page hero with effective date `19 Dec 2026`, compact in-page anchor TOC, readable `prose`-like typography using existing design tokens, public footer). Copy explicitly corrects OpenDesign's prototype inaccuracies:
     - Removes "preview build — data stays in this browser" text.
     - States strict PDPA compliance and zero NRIC/FIN collection.
     - Accurately explains that parent accounts may maintain isolated family/child sub-profiles (replacing the prototype's "No family sharing" claim with accurate tenant isolation: no cross-household sharing).

8. **RLS & Multi-Tenant Isolation**
   - No database schema or RLS changes are introduced by this change. Existing Supabase RLS guarantees remain unchanged: `user_id = auth.firebase_uid()` and child sub-profiles scoped strictly to `parent_id = auth.firebase_uid()`.

## Risks / Trade-offs

- [Existing unit/E2E tests break when `confirmPassword` becomes required on `signUpSchema`] → Update `apps/web/tests/auth/auth-schemas.test.ts`, `apps/web/tests/auth/auth-components.test.tsx`, and `apps/web/e2e/auth.spec.ts` as part of the task list.
- [Static legal copy requires future legal review before public launch] → Keep copy concise, accurate, and clearly dated (`19 Dec 2026`) in plain British English so it is easy to update in one place.
