# Design: Public Landing Page

## Architecture
- **Route Separation**:
  - `/` (`apps/web/src/app/page.tsx`): Server Component rendering the public landing page with modular client/interactive header (`LandingHeader` for theme toggle).
  - `/dashboard` (`apps/web/src/app/dashboard/page.tsx`): Houses the existing Family Insurance Portfolio dashboard previously at `/`.
- **Shell Bypass**:
  - `AppShell` checks `usePathname() === '/'` and renders `children` directly without the authenticated sidebar, top bar, or mobile bottom tab bar.
- **Visual System**:
  - Uses existing Tailwind CSS v4 tokens in `apps/web/src/app/globals.css` (`surface`, `surface-raised`, `text`, `text-muted`, `primary`, `on-primary`, `primary-subtle`, `border`, `border-strong`, and `covered` / `not-covered` / `caution` / `info` status tokens).
  - Dark specimen (`#sample`), closing CTA, and footer bands use the dark surface palette (`#11181F` background, `#F2F5F7` text, `#A9B4BE` muted text, `#5CC2CB` accent) in both light and dark modes, while the printed-matter `.sample-sheet` stays light (`#FFFFFF` / `#FAFAF7` with `#16212B` text).
- **Accessibility & Mobile-First**:
  - Skip-to-content link, semantic landmarks (`header`, `main`, `section`, `aside`, `footer`), native `<details>`/`<summary>` FAQ items, 44px+ touch targets, zero horizontal overflow on 375px mobile viewports.
