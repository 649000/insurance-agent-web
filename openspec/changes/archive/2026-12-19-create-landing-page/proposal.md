# Proposal: Create Public Landing Page

## Why
The root route (`/`) currently renders the Family Insurance Portfolio dashboard directly instead of a public-facing landing page. The OpenDesign brand system (`brand-design-md-coverly-working-name-7f5246/landing.html`) defines a dedicated public landing page that introduces Artificial Insurance Agent's plain-English, cited policy digest model before users sign up or open the app.

## What Changes
- Replace `/` (`apps/web/src/app/page.tsx`) with the public landing page following the OpenDesign `landing.html` layout, typography, semantic tokens, and copy.
- Move the Family Insurance Portfolio dashboard to `/dashboard` (`apps/web/src/app/dashboard/page.tsx`) and update auth redirects (`SignInForm`, `SignUpForm`, `AccountSecurityView`) and `AppShell` navigation links to point to `/dashboard`.
- Bypass `AppShell` chrome on `/` so the landing page renders its own full-bleed public header, dark specimen/closing bands, and footer.
- Copy the OpenDesign brand icon assets (`agent-icon-light-64.png`, `agent-icon-dark-64.png`) into `apps/web/public/logos/`.
- Add a client-side theme toggle (`light` / `dark`) in the landing page header matching OpenDesign's `aia.theme` persistence and `prefers-color-scheme` support.

## Capabilities
- `landing-page`: Public marketing and product explanation page at `/` with responsive layout, dark/light theme toggle, sample coverage answer sheet, and navigation to `/login`, `/signup`, and `/dashboard`.
