# Tasks

- [x] Create OpenSpec change `create-landing-page`
- [x] Copy OpenDesign brand icon assets (`agent-icon-light-64.png`, `agent-icon-dark-64.png`) to `apps/web/public/logos/`
- [x] Move existing Family Insurance Portfolio page from `/` to `/dashboard` and update `AppShell` and auth redirects
- [x] Implement the public landing page at `/` (`apps/web/src/app/page.tsx`) and `LandingHeader` (`apps/web/src/components/landing-header.tsx`) following OpenDesign `landing.html`
- [x] Update Vitest unit tests (`home-page.test.tsx`, `landing-page.test.tsx`) and Playwright E2E tests (`smoke.spec.ts`)
- [x] Run `pnpm --filter @insurance-agent/web typecheck`, `pnpm --filter @insurance-agent/web test`, and `pnpm --filter @insurance-agent/web build`
