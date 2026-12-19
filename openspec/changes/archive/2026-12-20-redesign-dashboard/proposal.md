## Why

The current `/dashboard` page still renders a placeholder portfolio layout (three boxed stat cards, bulky bordered policy cards, a family card switcher, and a left sidebar shell) that diverges from the calm, document-first **Artificial Insurance Agent** app layout defined in OpenDesign (`brand-design-md-coverly-working-name-7f5246`: `index.html` and `styles/app.css`). Redesigning the dashboard and authenticated shell brings `/dashboard` into full visual and structural alignment with our landing, auth, and legal pages.

## What Changes

- **OpenDesign Topbar App Shell (`AppShell`)**:
  - Replace the desktop left sidebar with the OpenDesign sticky topbar featuring the light/dark brand icon lockup (`Artificial` / `Insurance Agent`), horizontal underline navigation (`Ask`, `Policies`, `Settings`), a persistent light/dark theme toggle (`aia.theme`), and the account dropdown menu (`Settings`, `Sign Out`).
  - Update the mobile fixed bottom tab bar to the 3-tab OpenDesign layout (`Ask`, `Policies`, `Settings`) with a top active indicator line.
  - Keep existing bypass behaviour on public routes (`/`, `/login`, `/signup`, `/forgot-password`, `/terms`, `/privacy`).
- **Document-First Dashboard (`/dashboard`)**:
  - Replace the boxy card grid with the OpenDesign single-sheet layout (`bg-surface-raised border border-border rounded-lg` divided by horizontal rules).
  - **Page header**: `Coverage Review · [Date] · Sample Data` meta line, `Ask About Your Coverage` H1, and plain-English subtitle.
  - **Ask Block (first inside sheet)**: `Asking About` one-tap profile pill switcher with circular icon/initials avatars (`All Profiles`, `Alice Tan (You)`, `Lucas Tan · Child`), scope notice when filtered to one profile, 52px search/question input + primary `Ask` button, live answer area (`aria-live="polite"`) with semantic verdict badge, plain-English reason, always-open `ExclusionCallout`, clickable clause citation chips, and disclaimer, plus scrollable suggestion chips.
  - **Summary Strip**: Inline 3-column count band (`Active`, `Expiring Soon`, `Lapsed`) with hairline dividers and tabular numerals.
  - **Expiry Watch Ledger**: Policies lapsed or expiring within 60 days (soonest first), rendered as clean border-bottom ledger rows with `ExpiryBadge`, profile label, sum assured/claim limit, policy number in `JetBrains Mono`, and `View Policy →` opening a detail modal with always-open exclusions.
  - **Sheet Footer**: `PrivacyIndicator` line with links to `/privacy` and `/terms`.
- **Policy Detail & Clause Dialogs**:
  - Clicking a policy row opens a clean, accessible modal dialog showing insurer, product, policy number (`JetBrains Mono`), profile, sum insured / claim limit, expiry status, and always-open `ExclusionCallout`.
  - Clicking a citation chip in an answer opens a modal displaying the exact quoted clause reference.

## Capabilities

### Modified Capabilities
- `design-system`: Align the authenticated navigation shell requirement with the OpenDesign topbar + 3-tab mobile bottom bar (`Ask`, `Policies`, `Settings`) and the document-first home sheet hierarchy (Ask bar, summary strip, Expiry Watch ledger, privacy footer).

## Impact

- **Database / Supabase RLS**: No migrations or schema changes required.
- **Python backend**: No Lambda or API Gateway changes required.
- **Frontend (`apps/web`)**:
  - Update `apps/web/src/components/app-shell.tsx`.
  - Add dashboard feature slice under `apps/web/src/features/dashboard/` (`data/sample-digest.ts`, `components/dashboard-view.tsx`, `components/policy-detail-dialog.tsx`, `components/clause-dialog.tsx`).
  - Update `apps/web/src/app/dashboard/page.tsx`.
  - Update unit tests (`apps/web/tests/app-shell.test.tsx`, `apps/web/tests/home-page.test.tsx`) and Playwright smoke tests (`apps/web/e2e/smoke.spec.ts`).
- **PDPA Compliance**: Confirmed — zero NRIC/FIN fields, columns, or inputs are added. Sample data uses synthetic Singapore policy records labelled `Sample Data`.
