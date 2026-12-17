## MODIFIED Requirements

### Requirement: Email and Password Sign-In
The system SHALL allow existing users to sign in with their email address and password, validating inputs client-side before submission, displaying a generic authentication error on invalid credentials, and prompting for a 6-digit TOTP authenticator code when 2FA is enabled on the account.

#### Scenario: Successful sign-in with valid credentials
- **WHEN** a user without 2FA enabled submits registered email and password credentials on the sign-in form
- **THEN** the system authenticates the user and redirects them to the main portfolio view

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

### Requirement: Sign-In with Google
The system SHALL provide a one-click "Sign in with Google" popup flow that authenticates the user and establishes an active session, and SHALL prompt for a 6-digit TOTP authenticator code when 2FA is enabled on the account.

#### Scenario: Successful Google popup sign-in
- **WHEN** a user without 2FA enabled clicks "Sign in with Google" and completes the Google OAuth popup
- **THEN** the system establishes an authenticated session and redirects the user to the main portfolio view

#### Scenario: Google sign-in prompts for 6-digit TOTP code when 2FA is enabled
- **WHEN** a user with TOTP 2FA enabled completes the Google OAuth popup
- **THEN** the system detects the multi-factor challenge and prompts the user to enter the 6-digit code from their authenticator app

#### Scenario: User closes Google popup before completing
- **WHEN** a user dismisses or closes the Google OAuth popup
- **THEN** the system remains on the authentication screen without crashing or showing an unhandled error

## ADDED Requirements

### Requirement: Account Security Navigation
The system SHALL provide an accessible navigation link in the authenticated header to the Account Security settings page (`/settings/security`).

#### Scenario: Authenticated user navigates to Account Security
- **WHEN** an authenticated user clicks the "Security" link in the header
- **THEN** the system navigates to `/settings/security`
