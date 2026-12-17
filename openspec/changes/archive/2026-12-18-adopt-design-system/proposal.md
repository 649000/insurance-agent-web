## Why

`apps/web` currently uses default `shadcn/ui` blue tokens, generic `slate` surfaces, and placeholder `KiteCover SG` branding instead of the **Artificial Insurance Agent Design System** defined in OpenDesign. Adopting the design system now establishes consistent visual tokens, high-contrast accessibility pairs, typography, mobile-first navigation, and domain-specific UI primitives before policy and coverage features are built.

## What Changes

- **Brand & Copy Alignment**: Update application branding from `KiteCover SG` to **Artificial Insurance Agent** (`en-SG` British English, plain-English insurance phrasing, no sales or upsell patterns).
- **Colour & Contrast Tokens (`apps/web/src/app/globals.css`)**:
  - Replace default `shadcn/ui` palette with warm off-white surfaces (`#FAFAF7` canvas, `#FFFFFF` raised), deep teal primary (`#0F5C63` light / `#5CC2CB` dark), and high-contrast text (`#16212B` / `#4A5560` muted).
  - Add semantic coverage status pairs (`covered`, `not-covered`, `caution`, `info`) with dedicated light and dark mode tokens meeting >= 7:1 body contrast and >= 3:1 border/focus contrast.
- **Typography & Touch Targets**:
  - Load `Inter` (weights 400 and 600, tabular figures for premiums, sums insured, and dates) and `JetBrains Mono` (policy numbers only).
  - Enforce 16px minimum body size, 44px minimum control height for buttons/inputs, and `prefers-reduced-motion` compliance.
- **Mobile-First App Shell & Home Layout (`apps/web/src/app/layout.tsx`, `apps/web/src/app/page.tsx`)**:
  - 960px max desktop content width, responsive mobile-first layout with bottom tab bar on mobile (`Ask`, `Policies`, `Family`, `Settings`) and left sidebar on desktop.
  - Restructure home view to match the design system order: Ask Bar, expiring-soon items, policies list, and one-tap emergency claim access.
- **Core UI Primitives (`apps/web/src/components/ui/`)**:
  - Align `Button`, `Input`, `Badge`, `Card`, and `Alert` with the design system's 8px radius, `border-strong` (`#8A949E`), and contrast rules (no low-opacity muted text or faded disabled text).
  - Introduce reusable domain primitives: `ExpiryBadge`, `ExclusionCallout`, `PrivacyIndicator`, and `EmptyState`.

## Capabilities

### New Capabilities
- `design-system`: Design tokens, high-contrast light/dark colour pairs, typography (`Inter` & `JetBrains Mono`), responsive navigation shell (mobile bottom tabs / desktop sidebar), and core `shadcn/ui` + coverage UI primitives for Artificial Insurance Agent.

### Modified Capabilities
<!-- No existing spec requirements are modified; existing auth pages will inherit the updated theme tokens and UI primitives. -->

## Impact

- **Frontend UI (`apps/web`)**: Updates `src/app/globals.css`, `src/app/layout.tsx`, `src/app/page.tsx`, and `src/components/ui/*`. Existing `/login`, `/signup`, `/forgot-password`, and `/settings` pages inherit the updated tokens and primitives without functional changes.
- **Shared types (`packages/shared`)**: No changes required (continues to use existing `formatSgd`, `formatSgDate`, `formatSgDateLong` formatters).
- **Supabase RLS & Database**: No schema or RLS changes.
- **Python Backend (`services/functions`)**: No backend changes.
- **PDPA Compliance**: Verified—no NRIC/FIN fields, inputs, or identifiers are introduced. All UI copy and privacy indicators reinforce user-controlled document privacy.
