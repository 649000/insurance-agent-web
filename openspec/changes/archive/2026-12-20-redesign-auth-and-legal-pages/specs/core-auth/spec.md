## MODIFIED Requirements

### Requirement: Email and Password Sign-Up
The system SHALL allow new users to register an account using a valid email address, a password of at least 8 characters, a matching confirmation password, and an optional nickname. Sign-up SHALL NOT require a full legal name or any NRIC/FIN identifier. The sign-up form SHALL provide accessible Show/Hide toggles for password inputs and SHALL display links to the Terms of Use (`/terms`) and Privacy Policy (`/privacy`). When a nickname is provided, the system SHALL save it as the user's display name for their own profile. Upon successful registration, the system SHALL automatically trigger an email verification link to the registered email address.

#### Scenario: Successful sign-up with valid credentials
- **WHEN** a user submits a valid email address, a password with 8 or more characters, and a matching confirmation password on the sign-up form (with or without a nickname)
- **THEN** the system creates the account, saves the optional nickname as `displayName` if provided, sends a verification email, and transitions the user into an authenticated session

#### Scenario: Sign-up rejected for short password
- **WHEN** a user submits a password shorter than 8 characters
- **THEN** the system displays a validation error in British English without submitting the registration request

#### Scenario: Sign-up rejected for mismatched confirmation password
- **WHEN** a user submits a confirmation password that is empty or does not match the password field
- **THEN** the system displays a validation error in British English without submitting the registration request

#### Scenario: Sign-up rejected for invalid email format
- **WHEN** a user submits a malformed email address
- **THEN** the system displays an email validation error without submitting the registration request

#### Scenario: Sign-up does not require a full legal name
- **WHEN** a visitor views the sign-up form
- **THEN** no full legal name, NRIC, or FIN input field is presented or required to create an account

#### Scenario: Legal links visible on sign-up form
- **WHEN** a visitor views the sign-up form
- **THEN** the system displays an acknowledgement with clickable links to `/terms` and `/privacy`

### Requirement: Email and Password Sign-In
The system SHALL allow existing users to sign in with their email address and password, validating inputs client-side before submission, providing an accessible Show/Hide toggle for the password field, displaying a generic authentication error on invalid credentials, and prompting for a 6-digit TOTP authenticator code when 2FA is enabled on the account.

#### Scenario: Successful sign-in with valid credentials
- **WHEN** a user without 2FA enabled submits registered email and password credentials on the sign-in form
- **THEN** the system authenticates the user and redirects them to the main portfolio view

#### Scenario: Toggle password visibility on sign-in
- **WHEN** a user activates the Show/Hide control inside the password input
- **THEN** the input switches between masked (`password`) and visible (`text`) modes with updated accessible label and `aria-pressed` state

#### Scenario: Sign-in prompts for 6-digit TOTP code when 2FA is enabled
- **WHEN** a user with TOTP 2FA enabled submits valid email and password credentials
- **THEN** the system detects the multi-factor challenge and prompts the user to enter the 6-digit code from their authenticator app

#### Scenario: Completing sign-in with valid 6-digit TOTP code
- **WHEN** the user enters a valid 6-digit authenticator code at the 2FA sign-in prompt
- **THEN** the system resolves the multi-factor sign-in challenge and redirects the user to the main portfolio view

#### Scenario: Invalid 6-digit TOTP code during sign-in
- **WHEN** the user enters an incorrect 6-digit authenticator code at the 2FA sign-in prompt
- **THEN** the system displays an error message in British English and allows the user to retry

#### Scenario: Failed sign-in with incorrect credentials
- **WHEN** a user submits an unregistered email or incorrect password
- **THEN** the system displays a generic error message without revealing whether the email exists

## ADDED Requirements

### Requirement: Dedicated Unauthenticated Auth Layout
The system SHALL render `/login`, `/signup`, and `/forgot-password` inside a dedicated mobile-first authentication layout that omits the authenticated sidebar and mobile bottom navigation bar, displays the brand lockup linking back to `/`, and presents a zero-horizontal-scroll layout across mobile and desktop viewports.

#### Scenario: Unauthenticated auth pages omit authenticated navigation chrome
- **WHEN** a visitor opens `/login`, `/signup`, or `/forgot-password`
- **THEN** the system renders the brand lockup header and auth card without the authenticated sidebar or mobile bottom tab bar

#### Scenario: Sign-up page displays split overview panel on desktop
- **WHEN** a visitor opens `/signup` on a desktop viewport (`>= 980px`)
- **THEN** the system displays the dark-surface 3-step overview panel alongside the sign-up card

#### Scenario: Sign-up page stacks cleanly on mobile
- **WHEN** a visitor opens `/signup` on a mobile viewport (`< 980px`)
- **THEN** the system hides the secondary desktop aside and renders the sign-up card at full container width with zero horizontal scroll
