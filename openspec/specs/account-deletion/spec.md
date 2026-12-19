# account-deletion Specification

## Purpose
Allow authenticated users to permanently delete their account and all associated personal data (account profile, family member profiles including archived ones, insurance policies, and sign-in credentials) from Settings → Sign-in & Security.

## Requirements

### Requirement: Explicit Confirmation Before Deletion
The system SHALL require the user to explicitly confirm permanent account deletion by typing `DELETE` inside a confirmation dialog before triggering re-authentication or deleting any data.

#### Scenario: Confirmation button stays disabled until DELETE is typed
- **WHEN** a user opens the **Delete account** dialog
- **THEN** the confirm button remains disabled until the input value matches `DELETE` (case-sensitive)

#### Scenario: Cancelling deletion leaves account intact
- **WHEN** a user clicks **Cancel** in the confirmation dialog
- **THEN** no database records or auth credentials are deleted

### Requirement: Re-Authentication Required
The system SHALL require fresh identity verification via the existing re-authentication dialog before deleting user data or the Firebase Auth account.

#### Scenario: Prompting re-authentication after confirmation
- **WHEN** a user types `DELETE` and confirms inside the deletion dialog
- **THEN** the system opens the re-authentication dialog before running deletion

### Requirement: Safe Deletion Order
The system SHALL delete all Supabase `policies` and `profiles` rows owned by the authenticated user (including dependent and archived family profiles) **before** deleting the Firebase Auth account, and SHALL abort without deleting the Firebase Auth account if data deletion fails.

#### Scenario: Successful full deletion
- **WHEN** re-authentication succeeds and all Supabase records are deleted
- **THEN** the system deletes the Firebase Auth account, clears local storage theme state, and redirects the user to `/`

#### Scenario: Database deletion failure aborts auth deletion
- **WHEN** deleting Supabase records fails with an error
- **THEN** the Firebase Auth account is NOT deleted and an inline error message is displayed so the user can retry
