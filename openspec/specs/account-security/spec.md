# account-security Specification

## Purpose
Provides self-service account security management for authenticated KiteCover SG users, including recent re-authentication before sensitive actions, password updates or first-time password creation, verified email address changes, safe Google account linking/unlinking, and TOTP Two-Factor Authentication (2FA).

## Requirements

### Requirement: Recent Re-authentication for Sensitive Actions
The system SHALL require the user to verify their identity via password re-entry or Google popup re-authentication before performing sensitive account actions (updating or setting a password, changing an email address, enabling or disabling 2FA), or when the identity provider requires a recent login.

#### Scenario: Re-authentication with password succeeds
- **WHEN** an authenticated user with an email/password provider initiates a sensitive action and enters their current password in the re-authentication prompt
- **THEN** the system verifies the credential with the identity provider and proceeds with the requested sensitive action

#### Scenario: Re-authentication with Google popup succeeds
- **WHEN** an authenticated user with a Google provider initiates a sensitive action and completes the Google re-authentication popup
- **THEN** the system verifies the Google credential and proceeds with the requested sensitive action

#### Scenario: Re-authentication fails with incorrect password
- **WHEN** the user enters an incorrect password in the re-authentication prompt
- **THEN** the system displays a British English error message, aborts the sensitive action, and allows the user to retry

### Requirement: Change or Set Password
The system SHALL allow authenticated users who already have a password provider to update their password, and SHALL allow users who registered exclusively with Google to set a password for the first time so they can sign in with either email/password or Google.

#### Scenario: Existing password user updates password
- **WHEN** a user with a linked password provider completes recent re-authentication and submits a valid new password of at least 8 characters
- **THEN** the system updates the user's password and displays a confirmation message

#### Scenario: Google-only user sets a password for the first time
- **WHEN** a user whose account only has a Google provider completes recent re-authentication and submits a new password of at least 8 characters
- **THEN** the system links an email/password credential to the same user account and updates the UI to show that password sign-in is now enabled

#### Scenario: Password change rejected for short password
- **WHEN** a user submits a new password shorter than 8 characters
- **THEN** the system displays a validation error in British English without calling the identity provider

### Requirement: Change Email Address with Ownership Verification
The system SHALL allow an authenticated user to request an email address change by completing recent re-authentication and sending a verification link to the new email address before the change takes effect.

#### Scenario: Verification email sent to new email address
- **WHEN** an authenticated user completes recent re-authentication and submits a valid new email address different from their current email
- **THEN** the system sends a confirmation link to the new email address and displays a notice that the email will update only after the new address is verified

#### Scenario: Invalid new email rejected
- **WHEN** a user submits a malformed email address or an empty email field
- **THEN** the system displays a validation error without sending a verification email

### Requirement: Link or Unlink Google Account with Lockout Guard
The system SHALL allow authenticated users to connect or disconnect their Google account from Account Security settings, and SHALL prevent unlinking Google if no password provider is linked to the account.

#### Scenario: Link Google account to password-only account
- **WHEN** an authenticated user without a linked Google provider clicks "Link Google account" and completes the Google popup
- **THEN** the system links the Google provider to the current user account and displays the connected Google status

#### Scenario: Unlink Google account when password is set
- **WHEN** an authenticated user who has both a password provider and a Google provider linked clicks "Unlink Google"
- **THEN** the system disconnects the Google provider while preserving the email/password login and active session

#### Scenario: Safety lock blocks unlinking Google when no password is set
- **WHEN** an authenticated user whose only sign-in method is Google views the Google connection section
- **THEN** the system disables or blocks unlinking Google and explains that a password must be set first to prevent permanent account lockout

### Requirement: TOTP Two-Factor Authentication Enrollment and Management
The system SHALL allow authenticated users to enable TOTP-based 2FA using an authenticator app by generating a secret setup key, verifying a 6-digit code before enabling 2FA, and allowing users to turn off 2FA after recent re-authentication.

#### Scenario: Generate TOTP setup key and QR code
- **WHEN** an authenticated user without 2FA enabled completes recent re-authentication and initiates 2FA setup
- **THEN** the system generates a TOTP secret, displays a scannable QR code and a copyable manual secret key, and prompts for a 6-digit verification code

#### Scenario: Verify 6-digit code to enable 2FA
- **WHEN** the user enters a valid 6-digit code from their authenticator app during 2FA setup
- **THEN** the system finalises TOTP enrollment, enables 2FA on the account, and displays an active "2FA Enabled" status

#### Scenario: Invalid 6-digit code rejected during enrollment
- **WHEN** the user enters an invalid or malformed 6-digit code during 2FA setup
- **THEN** the system displays an error message without enabling 2FA

#### Scenario: Disable 2FA with re-authentication confirmation
- **WHEN** a user with 2FA enabled completes recent re-authentication and confirms turning off 2FA
- **THEN** the system unenrolls the TOTP factor and updates the account status to show 2FA is disabled
