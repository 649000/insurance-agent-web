## Why

Singapore families need a dedicated, privacy-minimal place to add, edit, and remove the people whose insurance policies they track (spouse, children, parents, dependants), separate from their own account settings. Today, `public.profiles` supports dependent records, but there is no `/family` UI or navigation entry to manage them.

## What Changes

- **Privacy-Minimal Family Data Model (`packages/shared`)**:
  - Add `DEPENDENT_RELATIONSHIPS` (`SPOUSE`, `CHILD`, `PARENT`, `DEPENDENT`) and `FamilyMemberInputSchema` accepting only:
    - `nickname` (required, 1–50 chars — stored in `full_name` and `preferred_name` so legal full names are never required)
    - `relationship` (required, one of `DEPENDENT_RELATIONSHIPS`)
    - `dateOfBirth` (optional `YYYY-MM-DD`, displayed `DD/MM/YYYY` — used only for optional age-based SG scheme reminders such as DPS ending at 65 or CareShield Life starting at 30)
  - Explicitly omit legal full name, gender, smoking status, and any NRIC/FIN fields from the family member form to minimise personal data collection under Singapore PDPA.
- **Database / RLS (`supabase/migrations`)**:
  - No schema migration required: reuses existing `public.profiles` (`parent_id`, `relationship`, `full_name`, `preferred_name`, `date_of_birth`) and existing RLS policies (`user_id = public.firebase_uid() OR parent_id = public.firebase_uid()`).
- **Frontend UI & Services (`apps/web`)**:
  - Add `apps/web/src/features/family/services/family-service.ts` isolating all Supabase queries for listing family profiles, reading policy counts per profile, creating, updating, and deleting dependent profiles.
  - Add `apps/web/src/features/family/components/family-view.tsx` and `/family` route (`apps/web/src/app/family/page.tsx`) showing:
    - The user's `SELF` card linking directly to `/settings` (**Settings → Account Profile**) to avoid duplicate edit forms.
    - Dependent profile cards with circular initials avatar (`UserAvatar`), relationship badge, optional birthday (`DD/MM/YYYY`), active policy count, Edit, and Delete with confirmation.
    - Accessible Add / Edit member modal dialog (mobile-first, minimum 44px touch targets).
  - Add **`Family`** to the main navigation bar and mobile bottom bar (`Ask` · `Policies` · `Family` · `Settings`) in `apps/web/src/components/app-shell.tsx`.
- **PDPA Compliance Verification**:
  - Strictly **no NRIC/FIN fields**, no legal full name prompt, no gender prompt, and no smoking status prompt on family profiles.

## Capabilities

### New Capabilities
- `family-profiles`: Manage privacy-minimal family/dependent profiles (`SPOUSE`, `CHILD`, `PARENT`, `DEPENDENT`) linked to the authenticated user's account, view active policy counts, and navigate to `/family` from the main navigation bar.

### Modified Capabilities
- (none)

## Impact

- **Shared types (`packages/shared`)**: `src/schemas/profile.ts`
- **Supabase RLS**: No migration needed (existing `public.profiles` & `public.policies` RLS reused)
- **Python backend (`services/functions`)**: No changes required (mutations isolated in `family-service.ts` under strict RLS for future portability)
- **Frontend UI (`apps/web`)**: New `/family` page, `src/features/family/*`, updated `src/components/app-shell.tsx`
- **Tests**: Unit & component tests in `apps/web/tests/family-service.test.ts`, `apps/web/tests/family-view.test.tsx`, and updated `apps/web/tests/app-shell.test.tsx`.
