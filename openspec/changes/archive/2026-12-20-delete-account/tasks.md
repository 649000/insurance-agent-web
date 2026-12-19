## 1. Deletion Services

- [x] 1.1 Add `deleteAllUserData(userId, firebaseToken)` to `apps/web/src/features/profile/services/profile-service.ts` deleting all `policies` and `profiles` rows owned by `userId` (including dependants and archived profiles).
- [x] 1.2 Add `deleteCurrentAccount(user)` to `apps/web/src/features/auth/services/auth-service.ts` wrapping Firebase `deleteUser`.

## 2. UI Component & Wiring

- [x] 2.1 Create `apps/web/src/features/auth/components/delete-account-card.tsx` with a confirmation dialog requiring the user to type `DELETE`, invoking `onRequireReauth`, deleting Supabase data first, then deleting the Firebase Auth user, and redirecting to `/`.
- [x] 2.2 Wire `DeleteAccountCard` into `apps/web/src/features/auth/components/account-security-view.tsx`.

## 3. Automated Tests & Verification

- [x] 3.1 Add unit/component tests for `deleteAllUserData` and `DeleteAccountCard` (disabled confirm until `DELETE`, cancel no-op, reauth trigger, abort on DB error, full delete + redirect).
- [x] 3.2 Run `pnpm --filter @insurance-agent/web typecheck`, `pnpm --filter @insurance-agent/web test`, and `openspec validate "delete-account" --strict`.
