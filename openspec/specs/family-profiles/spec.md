# family-profiles Specification

## Purpose
Enable authenticated users to add, view, edit, and remove privacy-minimal family member profiles (spouse, children, parents, dependants) linked to their account, so policies can be organised per person without collecting unnecessary personal data.

## Requirements

### Requirement: Family Navigation Entry
The system SHALL display a **Family** navigation link in both the desktop top navigation bar and the mobile bottom navigation bar alongside **Ask**, **Policies**, and **Settings**, linking to `/family`.

#### Scenario: Navigating to Family from primary navigation
- **WHEN** an authenticated user clicks or taps **Family** in the desktop or mobile navigation bar
- **THEN** the application navigates to `/family` and marks **Family** as the active navigation item

### Requirement: Privacy-Minimal Family Member Fields
The system SHALL allow users to create and edit family member profiles (`SPOUSE`, `CHILD`, `PARENT`, `DEPENDENT`) using only a **Nickname**, **Relationship**, and an optional **Birthday**. The form SHALL NOT ask for legal full name, gender, smoking status, or NRIC/FIN numbers.

#### Scenario: Adding a family member with nickname only
- **WHEN** a user submits the Add Family Member form with nickname `"Maya"`, relationship `"Child"`, and no birthday
- **THEN** the system validates the input, inserts a profile record scoped to the authenticated user's `user_id` and `parent_id`, and displays `"Maya"` with circular initials `"MA"`

#### Scenario: Rejecting blank nickname
- **WHEN** a user submits the form with an empty or whitespace-only nickname
- **THEN** the system prevents submission and displays inline validation feedback in British English

#### Scenario: Displaying optional birthday in Singapore format
- **WHEN** a family member profile has a saved birthday `2019-03-18`
- **THEN** the Family page displays it day-first as `18/03/2019`

### Requirement: Clear Separation Between Account Profile and Family
The system SHALL display the authenticated user's own `SELF` profile card in the Family view with a direct link to **Settings → Account Profile** (`/settings`), and SHALL NOT allow deleting the `SELF` profile from `/family`.

#### Scenario: Editing your own profile from Family
- **WHEN** a user views their own `SELF` card on `/family`
- **THEN** the card displays a **You** badge and a link to `/settings` (`Edit in Settings`) rather than a duplicate edit or delete control

### Requirement: Safe Removal of Family Members
The system SHALL require explicit confirmation before deleting a family member profile, warning the user if linked policies will also be removed.

#### Scenario: Confirming deletion of a dependant
- **WHEN** a user clicks **Remove** on a dependent profile and confirms deletion in the dialog
- **THEN** the system deletes the dependent profile via RLS, removes it from the list, and updates the view

#### Scenario: Cancelling deletion
- **WHEN** a user clicks **Remove** and cancels inside the confirmation dialog
- **THEN** no profile is deleted and the list remains unchanged

### Requirement: Archiving and Restoring Family Members
The system SHALL allow users to softly archive and restore dependent family member profiles via an `archived_at` timestamp, preserving linked policies while removing archived members from active counts and the active list.

#### Scenario: Archiving a family member
- **WHEN** a user clicks **Archive** on an active dependant profile
- **THEN** the system sets `archived_at` on the profile (guarded against `SELF`), removes the member from active counts and the active list, and shows them under a collapsible **Archived (N)** section

#### Scenario: Restoring an archived family member
- **WHEN** a user expands **Archived (N)** and clicks **Restore** on an archived dependant profile
- **THEN** the system clears `archived_at` and returns the member and their policy count to the active list and summary strip
