# Specification: Landing Page

## Purpose

Defines the public landing page served at `/` following the OpenDesign brand system, introducing Artificial Insurance Agent's plain-English, cited policy digest for Singapore families and routing visitors to sign in, sign up, or open the dashboard.

## Requirements

### Requirement: Public Landing Page at Root Route
The application SHALL render the public landing page at `/` following the OpenDesign `landing.html` structure and copy.

#### Scenario: Visitor loads root route
- **WHEN** a user navigates to `/`
- **THEN** the page displays the hero headline "Read the Fine Print. Before You Need It." with links to `/signup` ("Read Your Policies" when signed out, or "Open the App" to `/dashboard` when signed in) and `#sample` ("See How an Answer Reads")
- **AND** displays the "What Answers Sound Like" ledger with Covered, Not Covered, and Unclear examples
- **AND** displays the dark Sample Answer band (`#sample`) using an illustrative MediShield Life example, What It Reads (`#reads`), How It Works (`#how`), Nothing to Sell (`#independent`), Privacy (`#privacy`), FAQ (`#questions`) including PDPA protection and phased policy scope, Closing CTA, and public footer.

### Requirement: Public Header & Theme Toggle
The landing page SHALL render a top public header with brand identity, section anchor links, a light/dark theme toggle, and an auth-aware action: "Sign In" linking to `/login` when signed out, or "Open the App" linking to `/dashboard` when signed in.

#### Scenario: Signed-out visitor views header
- **WHEN** an unauthenticated user views `/`
- **THEN** the header displays "Sign In" linking to `/login` and does not display "Open the App".

#### Scenario: Signed-in user views header
- **WHEN** an authenticated user views `/`
- **THEN** the header displays "Open the App" linking to `/dashboard`.

#### Scenario: Visitor toggles colour theme
- **WHEN** the user clicks the theme toggle button in the landing page header
- **THEN** the `dark` class on `document.documentElement` is toggled and persisted in `localStorage` under `aia.theme`
- **AND** the button updates its `aria-pressed` and `aria-label` attributes.

### Requirement: Portfolio Dashboard Relocation
The existing Family Insurance Portfolio dashboard SHALL be served at `/dashboard`, and authenticated navigation and sign-in/sign-up redirects SHALL target `/dashboard`.

#### Scenario: Authenticated user opens the app
- **WHEN** a user clicks "Open the App" or completes sign-in/sign-up
- **THEN** they are navigated to `/dashboard` where the Family Insurance Portfolio is rendered inside `AppShell`.
