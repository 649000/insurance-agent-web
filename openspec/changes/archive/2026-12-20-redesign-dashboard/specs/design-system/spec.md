## MODIFIED Requirements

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
The dashboard view SHALL present content in the OpenDesign single-sheet order—page header, Ask Bar with profile scoping first, inline 3-column summary strip (`Active`, `Expiring Soon`, `Lapsed`), Expiry Watch policy ledger, and privacy footer—and SHALL provide reusable `ExpiryBadge`, `ExclusionCallout`, `PrivacyIndicator`, and `EmptyState` primitives.

#### Scenario: Exclusions remain visible without collapsing
- **WHEN** policy exclusions are displayed using `ExclusionCallout` inside an answer or policy detail dialog
- **THEN** exclusions are rendered immediately visible with a `4px` left border in the `not-covered` edge colour and are never hidden inside a collapsed accordion

#### Scenario: Expiry badge reflects days remaining
- **WHEN** `ExpiryBadge` is rendered for a policy expiry date
- **THEN** it displays the exact formatted date and days remaining using `covered` (> 60 days), `caution` (within 60 days), or `not-covered` (lapsed)
