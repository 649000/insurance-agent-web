## 1. App Shell & Shared Components

- [x] 1.1 Create OpenSpec change artifacts (`proposal.md`, `design.md`, `specs/design-system/spec.md`, `tasks.md`)
- [x] 1.2 Extract shared `ThemeToggle` component (`apps/web/src/components/theme-toggle.tsx`) and reuse it in `LandingHeader` and `AppShell`
- [x] 1.3 Update `AppShell` (`apps/web/src/components/app-shell.tsx`) to the OpenDesign sticky topbar (brand lockup, `Ask` / `Policies` / `Settings` underline nav, theme toggle, account dropdown) and 3-tab mobile bottom bar

## 2. Dashboard Feature Slice

- [x] 2.1 Create `apps/web/src/features/dashboard/data/sample-digest.ts` with synthetic Singapore profiles, policies, and deterministic sample Q&A matching (zero NRIC/FIN)
- [x] 2.2 Create accessible modal dialog components (`policy-detail-dialog.tsx` and `clause-dialog.tsx`) with Escape/backdrop close and always-open `ExclusionCallout`
- [x] 2.3 Create `apps/web/src/features/dashboard/components/dashboard-view.tsx` implementing the OpenDesign single-sheet layout (page head, Ask block with profile scope, summary strip, Expiry Watch ledger, full policies ledger anchor, and `PrivacyIndicator` footer)
- [x] 2.4 Update `apps/web/src/app/dashboard/page.tsx` to render `DashboardView`

## 3. Verification

- [x] 3.1 Update unit tests (`apps/web/tests/app-shell.test.tsx`, `apps/web/tests/home-page.test.tsx`)
- [x] 3.2 Update Playwright smoke tests (`apps/web/e2e/smoke.spec.ts`)
- [x] 3.3 Run typecheck, lint, unit tests, static build, and Playwright smoke tests
