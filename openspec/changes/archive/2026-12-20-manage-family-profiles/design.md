## Context

See `proposal.md` for motivation and scope. `public.profiles` already supports `parent_id`, `relationship` (`SELF`, `SPOUSE`, `CHILD`, `PARENT`, `DEPENDENT`), `full_name`, `preferred_name`, and `date_of_birth` with RLS policies scoped to `public.firebase_uid()`. `UserAvatar` and `formatSgDate` already exist.

## Goals / Non-Goals

**Goals:**
- Privacy-minimal CRUD for family member profiles using only `nickname`, `relationship`, and optional `dateOfBirth`.
- Reuse `public.profiles` without requiring a schema migration (`nickname` is saved to both `full_name` and `preferred_name`).
- Keep `SELF` profile management exclusively in `/settings` (**Settings → Account Profile**), linked from `/family`.
- Add **`Family`** to the main desktop top bar and mobile 4-tab bottom bar (`Ask` · `Policies` · `Family` · `Settings`).

**Non-Goals:**
- Legal full name, gender, smoking status, or NRIC/FIN inputs on family profiles.
- Dependent-specific login accounts (dependants remain sub-profiles owned by the parent account).
- Wiring live Supabase data into the dashboard `ProfileSwitcher` (kept separate to keep this change focused and minimal).

## Decisions

1. **Store `nickname` in both `full_name` and `preferred_name`**
   - *Rationale*: `public.profiles.full_name` is `NOT NULL`. Storing the nickname there satisfies the existing constraint with zero breaking DB migration and keeps existing components working automatically.
2. **Omit gender and smoking status from the Family form**
   - *Rationale*: Neither field is needed to store, organise, or answer questions about existing insurance policies. Only optional `dateOfBirth` is offered for age-banded SG coverage reminders (e.g., DPS ending at 65, CareShield Life starting at 30).
3. **Explicit delete confirmation warning about cascading policy deletion**
   - *Rationale*: `public.policies.profile_id` has `ON DELETE CASCADE`, so removing a member deletes their linked policies. Showing the policy count inside the confirmation dialog prevents accidental data loss.
4. **4-tab mobile bottom bar (`grid-cols-4`)**
   - *Rationale*: Single-word labels (`Ask`, `Policies`, `Family`, `Settings`) fit cleanly on 360px mobile viewports with `min-h-14` touch targets and zero horizontal scroll.

## Risks / Trade-offs

- **[Risk] Accidental deletion of a member who owns policies** → Mitigation: Inline confirmation modal displays the member's policy count before allowing deletion.
- **[Risk] Unconfigured/unreachable Supabase in offline demo mode** → Mitigation: Surface a clear inline error alert without crashing the shell.
