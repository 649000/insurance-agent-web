# design-system Specification

## Purpose
Defines the visual tokens, high-contrast accessibility rules, typography, responsive navigation shell, and core UI primitives for the Artificial Insurance Agent web application, modelled after the Artificial Insurance Agent Design System in OpenDesign.

## Requirements

### Requirement: Brand identity and plain-English Singapore copy
The web application SHALL display **Artificial Insurance Agent** as its brand identity and SHALL use British English (`en-SG`) with plain-English insurance phrasing, Singapore Dollar (`S$`) formatting, and day-first dates (`DD/MM/YYYY` or `DD MMM YYYY`).

#### Scenario: Application header and metadata reflect brand identity
- **WHEN** a user loads any page in `apps/web`
- **THEN** the page metadata title and application shell display `Artificial Insurance Agent` rather than `KiteCover SG`
- **AND** no promotional, upsell, or sales-oriented product cards appear in the interface

### Requirement: High-contrast light and dark colour tokens
The styling system SHALL define light-mode default surfaces (`#FAFAF7` page surface, `#FFFFFF` raised surface), deep teal primary (`#0F5C63` light, `#5CC2CB` dark), high-contrast text (`#16212B` / `#4A5560` muted in light mode; `#F2F5F7` / `#A9B4BE` muted in dark mode), strong input/control borders (`#8A949E` light / `#6B7783` dark), and semantic coverage status pairs (`covered`, `not-covered`, `caution`, `info`).

#### Scenario: Semantic status badges pair colour with icon and label
- **WHEN** a coverage status, expiry badge, or exclusion callout is rendered
- **THEN** it uses the corresponding semantic status token pair (`covered`, `not-covered`, `caution`, or `info`)
- **AND** it renders both an icon and a text label rather than relying on colour alone
- **AND** in dark mode, status badges render with a transparent background, a 1px status-coloured border, and status-coloured text

#### Scenario: Disabled and muted text preserve contrast
- **WHEN** muted, placeholder, or disabled UI text is rendered
- **THEN** text uses `text-muted` on its paired surface without opacity reduction
- **AND** disabled controls are indicated with a dashed border and disabled cursor rather than faded text

### Requirement: Typography and touch-target ergonomics
The application SHALL load `Inter` (weights 400 and 600, with tabular figures for financial amounts and dates) and `JetBrains Mono` (reserved for policy numbers), enforce a 16px minimum body font size, enforce a 44px minimum height for interactive buttons and inputs, and respect `prefers-reduced-motion`.

#### Scenario: Interactive controls meet touch-target height
- **WHEN** a primary, secondary, ghost, or destructive button or text input is rendered on mobile or desktop
- **THEN** its minimum height is `44px` with an `8px` border radius and a `2px` primary focus ring offset by `2px`

#### Scenario: Financial figures and policy numbers use designated typography
- **WHEN** premiums, sums insured, or dates are displayed
- **THEN** they render in `Inter` with tabular figures (`tabular-nums`)
- **AND** policy numbers render in `JetBrains Mono`

### Requirement: Mobile-first responsive navigation shell
The application shell SHALL constrain desktop content to a `960px` maximum width, provide a sticky topbar with brand lockup, horizontal underline navigation (`Ask`, `Policies`, `Settings`), theme toggle, and account menu on desktop viewports (`>= 1024px`), provide a fixed bottom 3-tab bar (`Ask`, `Policies`, `Settings`) on mobile viewports (`< 1024px`), and ensure zero horizontal overflow.

#### Scenario: Mobile viewport renders bottom navigation
- **WHEN** the authenticated application shell is viewed on a mobile viewport (`< 1024px`)
- **THEN** navigation renders as a fixed bottom tab bar with `Ask`, `Policies`, and `Settings` destinations
- **AND** the active destination displays a top indicator accent line
- **AND** there is zero horizontal scrolling

#### Scenario: Desktop viewport renders topbar navigation
- **WHEN** the authenticated application shell is viewed on a desktop viewport (`>= 1024px`)
- **THEN** navigation renders as horizontal underline tabs (`Ask`, `Policies`, `Settings`) inside the sticky topbar alongside the `960px` max-width main content area

### Requirement: Home screen information hierarchy and core primitives
The dashboard view SHALL present content in the OpenDesign single-sheet order—page header, Ask Bar with scalable profile pill switching (up to 4 inline avatar pills with a searchable overflow modal picker when more profiles exist), inline 3-column summary strip (`Active`, `Expiring Soon`, `Lapsed`), Expiry Watch policy ledger, and privacy footer—and SHALL provide reusable `ExpiryBadge`, `ExclusionCallout`, `PrivacyIndicator`, and `EmptyState` primitives.

#### Scenario: Exclusions remain visible without collapsing
- **WHEN** policy exclusions are displayed using `ExclusionCallout` inside an answer or policy detail dialog
- **THEN** exclusions are rendered immediately visible with a `4px` left border in the `not-covered` edge colour and are never hidden inside a collapsed accordion

#### Scenario: Expiry badge reflects days remaining
- **WHEN** `ExpiryBadge` is rendered for a policy expiry date
- **THEN** it displays the exact formatted date and days remaining using `covered` (> 60 days), `caution` (within 60 days), or `not-covered` (lapsed)
