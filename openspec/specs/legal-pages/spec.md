# legal-pages Specification

## Purpose

Provides public, mobile-first Terms of Use (`/terms`) and Privacy Policy (`/privacy`) pages for Artificial Insurance Agent written in plain British English (`en-SG`) to satisfy Singapore PDPA transparency requirements and back the legal links on the sign-up flow.

## Requirements

### Requirement: Terms of Use Page
The system SHALL provide a publicly accessible Terms of Use page at `/terms` describing the policy digest service, account responsibilities, acceptable use, citation disclaimer, non-advice scope, service availability, and account termination in plain British English (`en-SG`).

#### Scenario: Visitor accesses Terms of Use page
- **WHEN** a visitor navigates to `/terms`
- **THEN** the system displays the Terms of Use document with section headings, an effective date in Singapore day-first format (`DD MMM YYYY`), and in-page section navigation links without requiring authentication

#### Scenario: Terms of Use excludes mock preview copy and reflects Singapore scope
- **WHEN** a visitor reads `/terms`
- **THEN** the page does not contain browser-only preview disclaimers, uses British English spelling, and states that the service is not an insurer, broker, financial adviser, or claims handler

### Requirement: Privacy Policy Page
The system SHALL provide a publicly accessible Privacy Policy page at `/privacy` explaining what account and policy data is collected, how it is used, strict prohibition of NRIC/FIN collection under Singapore PDPA, isolated parent-owned family/child sub-profiles, retention and deletion rights, and user privacy choices.

#### Scenario: Visitor accesses Privacy Policy page
- **WHEN** a visitor navigates to `/privacy`
- **THEN** the system displays the Privacy Policy document with section headings, an effective date in Singapore day-first format (`DD MMM YYYY`), and in-page section navigation links without requiring authentication

#### Scenario: Privacy Policy states PDPA and no NRIC/FIN commitment
- **WHEN** a visitor reads `/privacy`
- **THEN** the page explicitly states that full NRIC/FIN numbers are not collected or stored and that any user-managed family or child sub-profiles remain strictly isolated to the owning account

### Requirement: Public Legal Page Layout and Mobile Responsiveness
The system SHALL render `/terms` and `/privacy` outside the authenticated `AppShell`, displaying a clean public header with brand lockup and sign-in/app navigation, a footer linking between `/`, `/login`, `/signup`, `/privacy`, and `/terms`, and zero horizontal scrolling on mobile viewports.

#### Scenario: Legal pages render without authenticated shell chrome
- **WHEN** a visitor opens `/terms` or `/privacy` on mobile or desktop
- **THEN** the system omits the authenticated sidebar and bottom tab bar and renders touch-friendly navigation links with zero horizontal overflow
