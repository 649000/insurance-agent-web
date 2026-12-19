## Context

See `proposal.md` for motivation. Reference design lives in OpenDesign project `brand-design-md-coverly-working-name-7f5246` (`index.html`, `styles/app.css`).

## Goals / Non-Goals

**Goals:**
- Match the OpenDesign topbar navigation, mobile 3-tab bottom bar, page header, single-sheet Ask layout, 3-column summary strip, Expiry Watch policy ledger, and footer closely.
- Reuse existing Tailwind v4 design tokens in `apps/web/src/app/globals.css` and existing UI primitives (`Badge`, `Button`, `ExclusionCallout`, `ExpiryBadge`, `Input`, `PrivacyIndicator`).
- Keep sample data isolated in `apps/web/src/features/dashboard/data/sample-digest.ts` so it can later be replaced by Supabase RLS service calls.
- Ensure zero horizontal scrolling on mobile viewports, `>= 44px` touch targets, `prefers-reduced-motion` compliance, and dark mode contrast.

**Non-Goals:**
- Connecting live Supabase reads or Python Lambda mutations (separate feature).
- Building the full `/policies` list page, file upload OCR pipeline, or `/notifications` page (links can point cleanly to `/dashboard#policies` / `/settings` for now).
- Collecting any NRIC/FIN or copying OpenDesign's prototype "local browser storage" disclaimers.

## Decisions

1. **Single Theme Toggle Helper**: Reuse the same `aia.theme` + `prefers-color-scheme` logic from `LandingHeader` inside `AppShell` (or extract a small `ThemeToggle` client component shared between `LandingHeader` and `AppShell`). Extracting `ThemeToggle` avoids duplication without over-engineering.
2. **Accessible Native-Like Dialogs**: Use a lightweight, accessible modal component (Escape to close, backdrop click to close, focus management, `role="dialog"`, `aria-modal="true"`, `aria-labelledby`) matching `.app-dialog` in OpenDesign — zero new npm dependencies.
3. **Sample Digest Data**: Provide 4 synthetic Singapore policies across `Alice Tan` (`You`) and `Lucas Tan` (`Child`) so all three summary buckets and Expiry Watch states can be exercised (including an expiring-soon policy, a lapsed policy, and active/lifelong cover). Never include NRIC/FIN.
4. **Rule-Based Sample Q&A**: Provide deterministic client-side matching for common questions (dental, CareShield Life, DPS / terminal illness, exclusions, expiry) scoped to the selected profile, plus a clear `Unclear` fallback that never guesses. Clearly label answers as `Sample wording shown for illustration`.
5. **No Next.js Backend Code**: All components render cleanly in static export (`output: 'export'`).

## Risks / Trade-offs

- **Existing tests check old dashboard copy**: `apps/web/tests/home-page.test.tsx`, `apps/web/tests/app-shell.test.tsx`, and `apps/web/e2e/smoke.spec.ts` assert the old `Family Insurance Portfolio` heading, left sidebar `complementary` role, and `+ Add Child Profile` button. These tests will be updated to verify the new OpenDesign structure and accessibility contracts.
- **`Policies` route**: Until a dedicated `/policies` page is built, the `Policies` nav tab and `View All Policies` link point to `/dashboard#policies` (rendering the full ledger below Expiry Watch or toggled inline so users can always browse all policies without a dead link). Let's include a clean `All Policies` section toggle or `#policies` section anchored cleanly so every link works!
