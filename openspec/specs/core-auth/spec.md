# core-auth Specification

## Purpose
Provides core user authentication for KiteCover SG using Firebase Auth, including email/password registration and sign-in, Google OAuth popup sign-in, safe account collision linking, live email verification status, anti-enumeration password reset, and instant sign-out.

## Requirements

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

### Requirement: Account Collision Handling for Email/Password and Google
When a user with an existing email/password account attempts to sign in with Google using the same email address and the identity provider reports a credential conflict, the system SHALL detect the conflict, prompt the user for their existing account password, verify the password, and link the Google credential to the existing account without creating a duplicate account.

#### Scenario: Detecting account collision on Google sign-in
- **WHEN** a user clicks "Sign in with Google" with an email that already has an email/password account and the provider returns a different-credential conflict
- **THEN** the system captures the pending Google credential, displays the email address, and prompts the user to enter their existing password to link the accounts

#### Scenario: Linking Google credential after password verification
- **WHEN** the user enters the correct password for the conflicting email/password account
- **THEN** the system signs in with email/password, links the pending Google credential to that account, and establishes a single unified authenticated session

#### Scenario: Incorrect password during collision linking
- **WHEN** the user enters an incorrect password in the account-linking prompt
- **THEN** the system displays an error message, keeps the pending Google credential available to retry, and does not link the accounts

### Requirement: Email Verification and Live Status Badge
The system SHALL display a live "Verified" or "Not verified" status badge for authenticated users, allow unverified users to resend the verification email, and allow refreshing verification status without signing out.

#### Scenario: Unverified user sees Not verified badge and resend control
- **WHEN** an authenticated user whose email is not yet verified views the application header or account status
- **THEN** the system displays a "Not verified" badge alongside actions to resend the verification email and refresh verification status

#### Scenario: Live status updates to Verified
- **WHEN** the user verifies their email via the link and triggers a status refresh or window focus reload
- **THEN** the system reloads the user's verification state and updates the badge to "Verified"

### Requirement: Anti-Enumeration Password Reset by Email
The system SHALL provide a self-service password reset form that sends a password reset link to the submitted email address and ALWAYS displays the same generic confirmation message regardless of whether the email exists in the system.

#### Scenario: Password reset requested for existing email
- **WHEN** a user submits a registered email address on the forgot-password form
- **THEN** the system triggers the password reset email and displays a generic confirmation message stating that a reset link has been sent if an account exists

#### Scenario: Password reset requested for non-existent email
- **WHEN** a user submits an email address that is not registered
- **THEN** the system suppresses any user-not-found error and displays the exact same generic confirmation message

### Requirement: Instant Sign Out
The system SHALL provide a Sign Out action for authenticated users that immediately clears the active session and returns the user to an unauthenticated state.

#### Scenario: User signs out
- **WHEN** an authenticated user clicks "Sign out"
- **THEN** the system clears the Firebase session, resets the client auth state to unauthenticated, and redirects to the sign-in screen

### Requirement: Account Security Navigation
The system SHALL provide an accessible navigation link in the authenticated header to the Account Security settings page (`/settings/security`).

#### Scenario: Authenticated user navigates to Account Security
- **WHEN** an authenticated user clicks the "Security" link in the header
- **THEN** the system navigates to `/settings/security`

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
