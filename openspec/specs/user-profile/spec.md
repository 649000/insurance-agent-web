# user-profile Specification

## Purpose
Provide each authenticated user with a dedicated, access-controlled personal profile record storing display name, birthday, gender, measurement unit preference, circular initials avatar fallback, and per-account theme preference persisted across sessions.

## Requirements

### Requirement: Dedicated Personal Profile Record
The system SHALL maintain exactly one primary personal profile record (`relationship = 'SELF'`, `parent_id IS NULL`) per authenticated user ID in PostgreSQL, isolated by Row Level Security so users can only read and modify their own profile and their dependent profiles.

#### Scenario: Auto-provisioning on first sign-in
- **WHEN** an authenticated user loads the application and has no `SELF` profile record yet
- **THEN** the system creates a single `SELF` profile linked to the user's Firebase UID using their auth display name or email local-part as the initial full name, default unit system `METRIC`, and default theme preference `SYSTEM`

#### Scenario: Preventing duplicate personal profiles
- **WHEN** a request attempts to insert a second `SELF` profile record for the same `user_id`
- **THEN** the database enforces uniqueness via a partial unique index and rejects the duplicate record

#### Scenario: Cross-account isolation
- **WHEN** an authenticated user attempts to read, update, or reassign ownership of another user's profile record
- **THEN** PostgreSQL Row Level Security blocks the operation

### Requirement: Personal Information Fields
The system SHALL allow an authenticated user to view and update their personal information fields without collecting or storing NRIC/FIN numbers: Full Name, Display (Preferred) Name, Date of Birth, Gender, and Unit Preference (`METRIC` or `IMPERIAL`).

#### Scenario: Updating personal information
- **WHEN** an authenticated user submits valid values for Full Name, Preferred Name, Date of Birth, Gender, and Unit Preference on `/settings`
- **THEN** the system validates the input at the client boundary, persists the changes to the user's `SELF` profile record, updates `updated_at`, and displays a confirmation message

#### Scenario: Rejecting invalid date of birth or empty full name
- **WHEN** a user submits an empty Full Name or a malformed Date of Birth
- **THEN** the system prevents submission and displays inline validation feedback in British English

#### Scenario: Singapore date display convention
- **WHEN** a saved Date of Birth is displayed in summary text or read-only views
- **THEN** the date is formatted day-first (`DD/MM/YYYY`) using the shared Singapore formatter

#### Scenario: No NRIC/FIN collection
- **WHEN** a user inspects the profile form, schema, and database table
- **THEN** no field, input, or column accepts or stores NRIC/FIN identifiers

### Requirement: Circular Initials Avatar Fallback
The system SHALL render a circular user avatar displaying the profile photo when a valid photo URL loads, and SHALL automatically fall back to circular initials derived from the user's display name or full name when no photo exists or the image fails to load.

#### Scenario: Multi-word display name fallback
- **WHEN** a user has no avatar photo and their display name is `"John Doe"`
- **THEN** the avatar renders circular initials `"JD"`

#### Scenario: Single-word display name fallback
- **WHEN** a user has no avatar photo and their display name is `"Alex"`
- **THEN** the avatar renders circular initials `"AL"`

#### Scenario: Broken photo URL fallback
- **WHEN** a user has an `avatarUrl` that fails to load
- **THEN** the avatar automatically falls back to displaying the user's circular initials without showing a broken image icon

### Requirement: Per-Account Theme Preference Persistence
The system SHALL persist each account's theme preference (`LIGHT`, `DARK`, or `SYSTEM`) in the database and apply it across sessions and devices, while mirroring the resolved choice locally for immediate initial paint.

#### Scenario: Switching theme via header toggle while signed in
- **WHEN** an authenticated user activates the header theme toggle
- **THEN** the document theme updates immediately, local storage is updated, and the user's `theme_preference` (`LIGHT` or `DARK`) is persisted to their profile record

#### Scenario: Selecting theme preference in Settings
- **WHEN** an authenticated user chooses `Light`, `Dark`, or `System` on `/settings`
- **THEN** the document theme updates immediately, local storage reflects the selection, and the preference is saved to their profile record

#### Scenario: Restoring theme across sessions
- **WHEN** an authenticated user signs in on a new session or device where their profile stores `DARK`
- **THEN** the application loads their profile preference and applies dark mode automatically

### Requirement: Clear Settings Navigation & Naming
The system SHALL keep a single top-level **Settings** navigation entry, display **Settings** as the umbrella page heading on both `/settings` and `/settings/security`, and present consistent sub-tabs using plain, user-friendly labels: **Account Profile** (`/settings`) for personal info and appearance, and **Sign-in & Security** (`/settings/security`) for email, password, connected sign-in methods, and two-factor authentication.

#### Scenario: Switching between Settings sub-pages
- **WHEN** an authenticated user navigates to `/settings` or `/settings/security`
- **THEN** the page displays the **Settings** heading and a shared sub-tab bar with **Account Profile** and **Sign-in & Security**, marking the current page active and preserving a single **Settings** item in the primary and mobile navigation bars

#### Scenario: Account menu uses consistent labels
- **WHEN** an authenticated user opens the account dropdown menu in the header
- **THEN** the menu displays a **Settings** section label with **Account Profile** (linking to `/settings`) and **Sign-in & Security** (linking to `/settings/security`)
