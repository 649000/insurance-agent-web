## 1. Design Tokens & Typography

- [x] 1.1 Update `apps/web/src/app/globals.css` with light/dark surface, text, deep teal primary, `border-strong`, and semantic coverage status tokens (`covered`, `not-covered`, `caution`, `info`), plus `prefers-reduced-motion` rules; verify `pnpm --filter @insurance-agent/web build` compiles CSS cleanly.
- [x] 1.2 Configure self-hosted `Inter` and `JetBrains Mono` via `next/font/local` in `apps/web/src/app/layout.tsx`, and update metadata title and brand copy to `Artificial Insurance Agent`; verify fonts and title render without console errors.

## 2. Core UI Primitives

- [x] 2.1 Update `apps/web/src/components/ui/button.tsx`, `input.tsx`, `badge.tsx`, `card.tsx`, and `alert.tsx` to enforce 44px minimum control height, `8px` radius, `border-strong` edges, `2px` focus ring, and high-contrast text (no opacity-faded muted/disabled text); verify unit tests pass.
- [x] 2.2 Create domain primitives in `apps/web/src/components/ui/`: `expiry-badge.tsx`, `exclusion-callout.tsx`, `privacy-indicator.tsx`, and `empty-state.tsx` using the semantic status pairs and `en-SG` formatting; verify Vitest unit tests cover all status states (`> 60 days`, `<= 60 days`, `lapsed`) and non-collapsed exclusions.

## 3. Mobile-First Navigation Shell & Home View

- [x] 3.1 Create `apps/web/src/components/app-shell.tsx` with `960px` max desktop width, fixed bottom tab bar on mobile (`Ask`, `Policies`, `Family`, `Settings`), and left sidebar on desktop (`>= 1024px`), and wire it into `apps/web/src/app/layout.tsx`; verify zero horizontal overflow on mobile (`375px`) and desktop (`1280px`).
- [x] 3.2 Update `apps/web/src/app/page.tsx` to use the design system hierarchy (Ask Bar with suggested chips first, one-tap emergency claim trigger, expiring-soon section, and policy cards with `ExpiryBadge` and `PrivacyIndicator`) using `Artificial Insurance Agent` branding; verify Vitest component tests pass.

## 4. Automated Verification

- [x] 4.1 Run `pnpm --filter @insurance-agent/web typecheck`, `pnpm --filter @insurance-agent/web test`, and `pnpm --filter @insurance-agent/web build` and verify all pass with zero errors.
