## 1. Shared Schemas

- [x] 1.1 Add `DEPENDENT_RELATIONSHIPS` and privacy-minimal `FamilyMemberInputSchema` (`nickname`, `relationship`, optional `dateOfBirth` — no legal full name, gender, smoking status, or NRIC/FIN) to `packages/shared/src/schemas/profile.ts` and verify `pnpm --filter @insurance-agent/shared typecheck` passes.

## 2. Frontend Family Service & UI

- [x] 2.1 Implement `apps/web/src/features/family/services/family-service.ts` with `listFamilyProfiles`, `getPolicyCountsByProfile`, `createFamilyMember`, `updateFamilyMember`, and `deleteFamilyMember` isolated behind Supabase RLS.
- [x] 2.2 Implement `apps/web/src/features/family/components/family-view.tsx` and `apps/web/src/app/family/page.tsx` with the `SELF` card linking to `/settings`, dependent cards with `UserAvatar`, policy counts, Singapore `DD/MM/YYYY` birthday formatting, Add/Edit modal dialog (nickname, relationship, optional birthday only), and delete confirmation dialog.
- [x] 2.3 Update `apps/web/src/components/app-shell.tsx` to add the **Family** tab (`/family`) in both desktop and 4-column mobile bottom navigation bars.

## 3. Automated Tests & Verification

- [x] 3.1 Add `apps/web/tests/family-service.test.ts` and `apps/web/tests/family-view.test.tsx`, and update `apps/web/tests/app-shell.test.tsx` for the 4-tab navigation.
- [x] 3.2 Run `pnpm --filter @insurance-agent/shared typecheck`, `pnpm --filter @insurance-agent/web typecheck`, `pnpm --filter @insurance-agent/web test`, and `pnpm --filter @insurance-agent/web build` and verify all pass.
