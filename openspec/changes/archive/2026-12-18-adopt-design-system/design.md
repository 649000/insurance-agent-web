## Context

See `proposal.md` for motivation. Currently, `apps/web` uses Tailwind CSS v4 with default `shadcn/ui` HSL colour variables in `src/app/globals.css`, `bg-slate-50` in `src/app/layout.tsx`, and a static portfolio page in `src/app/page.tsx`. The **Artificial Insurance Agent Design System** in OpenDesign defines exact hex tokens, contrast pairings, typography (`Inter` and `JetBrains Mono`), mobile-first navigation, and domain components.

No database tables, Supabase RLS policies, or Python backend endpoints are modified by this change; existing multi-tenant and dependent family RLS policies remain unchanged.

## Goals / Non-Goals

**Goals:**
- Encode all light and dark design tokens from the OpenDesign specification into `apps/web/src/app/globals.css` using Tailwind CSS v4 `@theme` and CSS custom properties.
- Configure `Inter` and `JetBrains Mono` via `next/font/google` in `apps/web/src/app/layout.tsx` (static-export compatible).
- Build a mobile-first responsive shell (`AppShell`) with a bottom tab bar on mobile (`Ask`, `Policies`, `Family`, `Settings`) and left sidebar on desktop (`960px` max content width).
- Update `shadcn/ui` primitives (`Button`, `Input`, `Badge`, `Card`, `Alert`) to meet 44px touch targets, `8px` radius, `border-strong` edges, and high-contrast text rules.
- Add reusable domain primitives (`ExpiryBadge`, `ExclusionCallout`, `PrivacyIndicator`, `EmptyState`) and update `apps/web/src/app/page.tsx` to follow the Ask-first home layout.

**Non-Goals:**
- Implementing live AI Q&A streaming, PDF upload/OCR, or live Supabase policy queries (this change establishes the visual system, shell, and primitives only).
- Adding any `/app/api/*` routes or backend mutations (strictly forbidden per `AGENTS.md`).
- Introducing third-party UI component libraries beyond `shadcn/ui` and `lucide-react`.

## Decisions

1. **CSS Custom Properties + Tailwind v4 `@theme` mapping in `globals.css`**
   - *Decision*: Define semantic tokens (`--surface`, `--surface-raised`, `--text`, `--text-muted`, `--primary`, `--border-strong`, `--covered-*`, `--not-covered-*`, `--caution-*`, `--info-*`) in `:root` and `.dark`, and map them in `@theme` alongside `shadcn/ui` compatibility aliases (`--background`, `--foreground`, `--card`, `--border`, etc.).
   - *Rationale*: Existing auth pages (`/login`, `/signup`, `/forgot-password`, `/settings`) use `shadcn/ui` utility classes (`bg-background`, `text-foreground`, `border-border`). Mapping both semantic tokens and `shadcn/ui` aliases ensures existing pages immediately inherit the warm off-white + deep teal palette without breaking.
   - *Alternative considered*: Replacing all `shadcn/ui` variable names everywhere. Rejected because it creates unnecessary churn in auth forms.

2. **Self-hosted fonts via `next/font/local` (zero runtime or build-time CDN dependency)**
   - *Decision*: Bundle the `Inter` and `JetBrains Mono` variable `.woff2` files from OpenDesign in `apps/web/src/app/fonts/` and load them via `next/font/local` in `layout.tsx`, exposing CSS variables `--font-inter` and `--font-jetbrains-mono`.
   - *Rationale*: Works 100% hermetically offline in CI and `output: 'export'` static builds without network calls to `fonts.googleapis.com`, avoids layout shift, and satisfies strict CSP.
   - *Alternative considered*: `next/font/google`. Rejected because it requires outbound network access to `fonts.googleapis.com` at build time, which fails in hermetic offline environments.

3. **Mobile-first navigation shell (`bottom tab bar` < 1024px, `left sidebar` >= 1024px)**
   - *Decision*: Implement a shared `AppShell` component used in `layout.tsx` that renders a sticky compact top bar (brand + auth controls), a fixed bottom navigation bar on mobile/tablet (`lg:hidden`), and a left sidebar on desktop (`hidden lg:flex`), with `pb-20 lg:pb-8` on `<main>` so bottom tabs never obscure content.
   - *Rationale*: Matches the design system's crisis-ready mobile-first layout where a user on a phone can reach `Ask`, `Policies`, `Family`, and `Settings` with one thumb tap.

4. **Dark mode support via `class` + `prefers-color-scheme`**
   - *Decision*: Keep `@custom-variant dark (&:where(.dark, .dark *));` and define `.dark` tokens matching the design system's dark palette (`#11181F` surface, `#1A232C` raised, `#5CC2CB` primary, transparent bordered status badges).

## Risks / Trade-offs

- **Auth page visual regression** → Existing `/login`, `/signup`, `/forgot-password`, and `/settings` pages rely on `shadcn/ui` `Button`, `Input`, `Card`, and `Alert`. Mitigation: Run `pnpm --filter @insurance-agent/web test`, `typecheck`, `build`, and Playwright E2E checks after updating primitives.
- **Mobile bottom tab bar overlapping form submit buttons** → Fixed bottom bars can cover the bottom of scrollable pages. Mitigation: Apply sufficient bottom padding (`pb-20`) on `<main>` on mobile viewports and verify on `375x812` mobile viewport.
