## Context

See `proposal.md` for motivation and scope. `AccountSecurityView` already integrates `<ReauthDialog />` for sensitive operations (password change, email change, disabling 2FA). `public.profiles` and `public.policies` already enforce RLS `DELETE` policies for `user_id = public.firebase_uid() OR parent_id = public.firebase_uid()`.

## Goals / Non-Goals

**Goals:**
- Provide a clear, safe, irreversible account deletion flow in **Settings → Sign-in & Security**.
- Reuse `<ReauthDialog />` so both password and Google-linked accounts can verify identity.
- Delete data *before* deleting the Firebase Auth user so failures never orphan database rows behind a deleted login.

**Non-Goals:**
- Server-side S3 object prefix purge (tracked as a follow-up once policy document storage has backend deletion endpoints).
- Soft-deleting / deactivating the Firebase Auth account (deletion is permanent per user request).

## Decisions

1. **Delete `policies` then `profiles`, then Firebase `deleteUser(user)`**
   - *Rationale*: Running DB deletes while the Firebase ID token is still valid lets Supabase RLS authenticate the user cleanly. Deleting `policies` explicitly first also ensures no orphaned rows remain if any policy lacks `profile_id` cascade semantics.
2. **Require typing `DELETE` + `<ReauthDialog />`**
   - *Rationale*: Typing `DELETE` prevents accidental clicks; `<ReauthDialog />` guarantees Firebase's `requires-recent-login` check succeeds seamlessly.
3. **Clear `aia.theme` only after deletion completes**
   - *Rationale*: Leaves the UI consistent if the user cancels or hits an error.

## Risks / Trade-offs

- **[Risk] Firebase `deleteUser` fails after Supabase rows are deleted** → Mitigation: Re-authentication runs immediately before DB deletion, minimising the window where `auth/requires-recent-login` can occur. Surface a clear error message if `deleteUser` still fails.
- **[Risk] Uploaded S3 files from future policy uploads are not yet purged** → Mitigation: Documented in `proposal.md` as a follow-up task for the Python Lambda backend.
