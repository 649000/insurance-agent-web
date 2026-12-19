'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Archive,
  ArchiveRestore,
  ChevronDown,
  Pencil,
  Plus,
  Settings,
  Trash2,
  X,
} from 'lucide-react';
import {
  DEPENDENT_RELATIONSHIPS,
  FamilyMemberInputSchema,
  formatSgDate,
  type DependentRelationship,
  type Profile,
  type ProfileRelationship,
} from '@insurance-agent/shared';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { UserAvatar } from '@/components/ui/user-avatar';
import { useAuth } from '@/features/auth/hooks/auth-context';
import {
  archiveFamilyMember,
  createFamilyMember,
  deleteFamilyMember,
  getPolicyCountsByProfile,
  listFamilyProfiles,
  unarchiveFamilyMember,
  updateFamilyMember,
} from '@/features/family/services/family-service';

const RELATIONSHIP_LABELS: Record<ProfileRelationship, string> = {
  SELF: 'You',
  SPOUSE: 'Spouse',
  CHILD: 'Child',
  PARENT: 'Parent',
  DEPENDENT: 'Dependant',
};

function getDisplayName(profile: Profile): string {
  return profile.preferredName?.trim() || profile.fullName.trim() || 'Member';
}

function formatPolicyCount(count: number): string {
  if (count === 1) return '1 active policy';
  return `${count} active policies`;
}

export function FamilyView() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const [profiles, setProfiles] = React.useState<Profile[]>([]);
  const [policyCounts, setPolicyCounts] = React.useState<Record<string, number>>(
    {},
  );
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  // Add / Edit dialog state
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editingProfile, setEditingProfile] = React.useState<Profile | null>(
    null,
  );
  const [nickname, setNickname] = React.useState('');
  const [relationship, setRelationship] =
    React.useState<DependentRelationship>('CHILD');
  const [dateOfBirth, setDateOfBirth] = React.useState('');
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string>>(
    {},
  );
  const [submitting, setSubmitting] = React.useState(false);

  // Delete confirmation dialog state
  const [deletingProfile, setDeletingProfile] = React.useState<Profile | null>(
    null,
  );
  const [deleting, setDeleting] = React.useState(false);
  const [archivingId, setArchivingId] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!authLoading && !user) {
      router.replace('/login');
    }
  }, [authLoading, user, router]);

  const loadData = React.useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);

    try {
      const token = await user.getIdToken();
      const [loadedProfiles, loadedCounts] = await Promise.all([
        listFamilyProfiles(user.uid, token),
        getPolicyCountsByProfile(token).catch(() => ({})),
      ]);
      setProfiles(loadedProfiles);
      setPolicyCounts(loadedCounts);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load family profiles right now.',
      );
    } finally {
      setLoading(false);
    }
  }, [user]);

  React.useEffect(() => {
    if (authLoading || !user) return;
    void loadData();
  }, [authLoading, user, loadData]);

  React.useEffect(() => {
    if (!dialogOpen && !deletingProfile) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setDialogOpen(false);
        setDeletingProfile(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [dialogOpen, deletingProfile]);

  const openAddDialog = () => {
    setEditingProfile(null);
    setNickname('');
    setRelationship('CHILD');
    setDateOfBirth('');
    setFieldErrors({});
    setDialogOpen(true);
  };

  const openEditDialog = (member: Profile) => {
    setEditingProfile(member);
    setNickname(getDisplayName(member));
    setRelationship(
      member.relationship === 'SELF' ? 'CHILD' : member.relationship,
    );
    setDateOfBirth(member.dateOfBirth ?? '');
    setFieldErrors({});
    setDialogOpen(true);
  };

  const handleSaveMember = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!user) return;

    setFieldErrors({});
    setError(null);

    const parsed = FamilyMemberInputSchema.safeParse({
      nickname: nickname.trim(),
      relationship,
      dateOfBirth: dateOfBirth.trim() || null,
    });

    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? 'form');
        if (!nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setFieldErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    try {
      const token = await user.getIdToken();
      if (editingProfile) {
        const updated = await updateFamilyMember(
          editingProfile.id,
          user.uid,
          parsed.data,
          token,
        );
        setProfiles((prev) =>
          prev.map((item) => (item.id === updated.id ? updated : item)),
        );
      } else {
        const created = await createFamilyMember(user.uid, parsed.data, token);
        setProfiles((prev) => [...prev, created]);
      }
      setDialogOpen(false);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to save family member right now.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleArchiveToggle = async (member: Profile) => {
    if (!user) return;
    setArchivingId(member.id);
    setError(null);

    try {
      const token = await user.getIdToken();
      const updated = member.archivedAt
        ? await unarchiveFamilyMember(member.id, user.uid, token)
        : await archiveFamilyMember(member.id, user.uid, token);
      setProfiles((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item)),
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : member.archivedAt
            ? 'Unable to restore family member right now.'
            : 'Unable to archive family member right now.',
      );
    } finally {
      setArchivingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!user || !deletingProfile) return;
    setDeleting(true);
    setError(null);

    try {
      const token = await user.getIdToken();
      await deleteFamilyMember(deletingProfile.id, user.uid, token);
      setProfiles((prev) =>
        prev.filter((item) => item.id !== deletingProfile.id),
      );
      setDeletingProfile(null);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to remove family member right now.',
      );
    } finally {
      setDeleting(false);
    }
  };

  if (authLoading || !user) {
    return (
      <div className="space-y-6">
        <div className="h-9 w-40 animate-pulse rounded-lg bg-primary-subtle" />
        <div className="h-64 animate-pulse rounded-lg border border-border bg-surface-raised" />
      </div>
    );
  }

  const selfProfile = profiles.find((p) => p.relationship === 'SELF') ?? null;
  const activeDependants = profiles.filter(
    (p) => p.relationship !== 'SELF' && !p.archivedAt,
  );
  const archivedDependants = profiles.filter(
    (p) => p.relationship !== 'SELF' && Boolean(p.archivedAt),
  );
  const activeProfilesCount = (selfProfile ? 1 : 0) + activeDependants.length;
  const totalPolicies = [
    ...(selfProfile ? [selfProfile] : []),
    ...activeDependants,
  ].reduce((sum, item) => sum + (policyCounts[item.id] ?? 0), 0);

  return (
    <div className="space-y-6 sm:space-y-7">
      {/* Page Header — OpenDesign single-sheet alignment */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-[28px] font-semibold leading-tight tracking-tight text-text sm:text-[32px]">
            Family
          </h1>
          <p className="text-base text-text-muted">
            People whose policies you track.
          </p>
        </div>

        <Button
          type="button"
          onClick={openAddDialog}
          className="min-h-11 w-full shrink-0 sm:w-auto"
        >
          <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" />
          Add family member
        </Button>
      </header>

      {/* Inline summary strip — matches dashboard-view rhythm */}
      {!loading && profiles.length > 0 && (
        <section
          aria-label="Family summary"
          className="grid grid-cols-2 divide-x divide-border rounded-lg border border-border bg-surface-raised py-3.5 sm:grid-cols-3"
        >
          <div className="px-4 sm:px-5">
            <span className="block text-xs font-semibold uppercase tracking-wide text-text-muted">
              People
            </span>
            <span className="mt-0.5 block text-2xl font-semibold tabular-nums text-text">
              {activeProfilesCount}
            </span>
          </div>
          <div className="px-4 sm:px-5">
            <span className="block text-xs font-semibold uppercase tracking-wide text-text-muted">
              Dependants
            </span>
            <span className="mt-0.5 block text-2xl font-semibold tabular-nums text-text">
              {activeDependants.length}
            </span>
          </div>
          <div className="col-span-2 border-t border-border px-4 pt-3 sm:col-span-1 sm:border-t-0 sm:px-5 sm:pt-0">
            <span className="block text-xs font-semibold uppercase tracking-wide text-text-muted">
              Active Policies
            </span>
            <span className="mt-0.5 block text-2xl font-semibold tabular-nums text-text">
              {totalPolicies}
            </span>
          </div>
        </section>
      )}

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* OpenDesign flat ledger list */}
      {loading ? (
        <div className="divide-y divide-border rounded-lg border border-border bg-surface-raised">
          <div className="h-[76px] animate-pulse px-4 py-4 sm:px-6" />
          <div className="h-[76px] animate-pulse px-4 py-4 sm:px-6" />
          <div className="h-[76px] animate-pulse px-4 py-4 sm:px-6" />
        </div>
      ) : (
        <section
          aria-label="Family members"
          className="rounded-lg border border-border bg-surface-raised"
        >
          {/* Primary account holder row */}
          {selfProfile && (
            <div className="flex flex-col gap-3 border-b border-border px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-5">
              <div className="flex min-w-0 items-center gap-3.5">
                <UserAvatar
                  name={getDisplayName(selfProfile)}
                  avatarUrl={selfProfile.avatarUrl ?? user.photoURL}
                  size="md"
                />
                <div className="min-w-0 space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="truncate text-base font-semibold leading-snug text-text">
                      {getDisplayName(selfProfile)}
                    </span>
                    <Badge variant="info">You</Badge>
                  </div>
                  <p className="text-sm tabular-nums text-text-muted">
                    {formatPolicyCount(policyCounts[selfProfile.id] ?? 0)}
                    {selfProfile.dateOfBirth
                      ? ` · Born ${formatSgDate(selfProfile.dateOfBirth)}`
                      : ''}
                  </p>
                </div>
              </div>

              <Link
                href="/settings"
                className="inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-border-strong bg-surface-raised px-3.5 py-2 text-sm font-semibold text-text no-underline transition-colors hover:border-primary hover:bg-primary-subtle hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <Settings className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Edit in Settings</span>
              </Link>
            </div>
          )}

          {/* Dependant rows */}
          {activeDependants.length === 0 ? (
            <div className="p-4 sm:p-6">
              <EmptyState
                message="No active family members. Add a spouse, child, parent, or dependant to organise their policies."
                actionLabel="Add your first member"
                onAction={openAddDialog}
              />
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {activeDependants.map((member) => {
                const name = getDisplayName(member);
                const count = policyCounts[member.id] ?? 0;
                const isBusy = archivingId === member.id;

                return (
                  <li
                    key={member.id}
                    className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-5"
                  >
                    <div className="flex min-w-0 items-center gap-3.5">
                      <UserAvatar name={name} size="md" />
                      <div className="min-w-0 space-y-0.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="truncate text-base font-semibold leading-snug text-text">
                            {name}
                          </span>
                          <Badge variant="outline">
                            {RELATIONSHIP_LABELS[member.relationship]}
                          </Badge>
                        </div>
                        <p className="text-sm tabular-nums text-text-muted">
                          {formatPolicyCount(count)}
                          {member.dateOfBirth
                            ? ` · Born ${formatSgDate(member.dateOfBirth)}`
                            : ''}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => openEditDialog(member)}
                        aria-label={`Edit ${name}`}
                        disabled={isBusy}
                        className="min-h-11 flex-1 sm:flex-none"
                      >
                        <Pencil className="mr-1.5 h-4 w-4" aria-hidden="true" />
                        Edit
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        onClick={() => void handleArchiveToggle(member)}
                        aria-label={`Archive ${name}`}
                        disabled={isBusy}
                        className="min-h-11 flex-1 sm:flex-none"
                      >
                        <Archive className="mr-1.5 h-4 w-4" aria-hidden="true" />
                        {isBusy ? 'Archiving...' : 'Archive'}
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        onClick={() => setDeletingProfile(member)}
                        aria-label={`Remove ${name}`}
                        disabled={isBusy}
                        className="min-h-11 flex-1 text-not-covered-text hover:bg-not-covered-bg hover:text-not-covered-text sm:flex-none"
                      >
                        <Trash2 className="mr-1.5 h-4 w-4" aria-hidden="true" />
                        Remove
                      </Button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      )}

      {/* Archived members — reversible, preserves linked policies */}
      {!loading && archivedDependants.length > 0 && (
        <details className="group rounded-lg border border-border bg-surface-raised">
          <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 px-4 py-3.5 text-sm font-semibold text-text-muted transition-colors hover:text-text sm:px-6 [&::-webkit-details-marker]:hidden">
            <span>Archived ({archivedDependants.length})</span>
            <ChevronDown
              className="h-4 w-4 transition-transform group-open:rotate-180"
              aria-hidden="true"
            />
          </summary>
          <ul className="divide-y divide-border border-t border-border">
            {archivedDependants.map((member) => {
              const name = getDisplayName(member);
              const count = policyCounts[member.id] ?? 0;
              const isBusy = archivingId === member.id;

              return (
                <li
                  key={member.id}
                  className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-5"
                >
                  <div className="flex min-w-0 items-center gap-3.5">
                    <UserAvatar name={name} size="md" />
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="truncate text-base font-semibold leading-snug text-text">
                          {name}
                        </span>
                        <Badge variant="outline">
                          {RELATIONSHIP_LABELS[member.relationship]}
                        </Badge>
                        <Badge variant="secondary">Archived</Badge>
                      </div>
                      <p className="text-sm tabular-nums text-text-muted">
                        {formatPolicyCount(count)}
                        {member.dateOfBirth
                          ? ` · Born ${formatSgDate(member.dateOfBirth)}`
                          : ''}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 sm:shrink-0">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => void handleArchiveToggle(member)}
                      aria-label={`Restore ${name}`}
                      disabled={isBusy}
                      className="min-h-11 flex-1 sm:flex-none"
                    >
                      <ArchiveRestore
                        className="mr-1.5 h-4 w-4"
                        aria-hidden="true"
                      />
                      {isBusy ? 'Restoring...' : 'Restore'}
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={() => setDeletingProfile(member)}
                      aria-label={`Remove ${name}`}
                      disabled={isBusy}
                      className="min-h-11 flex-1 text-not-covered-text hover:bg-not-covered-bg hover:text-not-covered-text sm:flex-none"
                    >
                      <Trash2 className="mr-1.5 h-4 w-4" aria-hidden="true" />
                      Remove
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        </details>
      )}

      {/* Add / Edit Dialog */}
      {dialogOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="family-dialog-title"
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4"
        >
          <div className="w-full max-w-md rounded-t-xl border border-border bg-surface-raised p-5 shadow-xl sm:rounded-lg sm:p-6">
            <div className="flex items-center justify-between gap-2 border-b border-border pb-3">
              <h2
                id="family-dialog-title"
                className="text-lg font-semibold text-text"
              >
                {editingProfile ? 'Edit family member' : 'Add family member'}
              </h2>
              <button
                type="button"
                onClick={() => setDialogOpen(false)}
                aria-label="Close dialog"
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg text-text-muted transition-colors hover:bg-primary-subtle hover:text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSaveMember} noValidate className="mt-4 space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="member-nickname">Nickname</Label>
                <Input
                  id="member-nickname"
                  name="nickname"
                  type="text"
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  placeholder="e.g. Maya, Dad, or Wife"
                  aria-invalid={Boolean(fieldErrors.nickname)}
                  disabled={submitting}
                  className="min-h-11"
                />
                {fieldErrors.nickname && (
                  <p role="alert" className="text-xs text-not-covered-text">
                    {fieldErrors.nickname}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="member-relationship">Relationship</Label>
                <select
                  id="member-relationship"
                  name="relationship"
                  value={relationship}
                  onChange={(e) =>
                    setRelationship(e.target.value as DependentRelationship)
                  }
                  disabled={submitting}
                  className="flex min-h-11 w-full rounded-lg border border-border-strong bg-surface-raised px-3 py-2 text-base text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:border-dashed"
                >
                  {DEPENDENT_RELATIONSHIPS.map((option) => (
                    <option key={option} value={option}>
                      {RELATIONSHIP_LABELS[option]}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="member-dob">
                  Birthday{' '}
                  <span className="font-normal text-text-muted">(optional)</span>
                </Label>
                <Input
                  id="member-dob"
                  name="dateOfBirth"
                  type="date"
                  value={dateOfBirth}
                  onChange={(e) => setDateOfBirth(e.target.value)}
                  aria-invalid={Boolean(fieldErrors.dateOfBirth)}
                  disabled={submitting}
                  className="min-h-11 tabular-nums"
                />
                {fieldErrors.dateOfBirth ? (
                  <p role="alert" className="text-xs text-not-covered-text">
                    {fieldErrors.dateOfBirth}
                  </p>
                ) : (
                  <p className="text-xs text-text-muted">
                    Only used for age-based reminders (e.g. DPS ending at 65 or
                    CareShield Life starting at 30).
                  </p>
                )}
              </div>

              <div className="flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:justify-end">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setDialogOpen(false)}
                  disabled={submitting}
                  className="min-h-11"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={submitting}
                  className="min-h-11"
                >
                  {submitting
                    ? 'Saving...'
                    : editingProfile
                      ? 'Save changes'
                      : 'Add member'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete confirmation dialog */}
      {deletingProfile && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-member-title"
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4"
        >
          <div className="w-full max-w-md rounded-t-xl border border-border bg-surface-raised p-5 shadow-xl sm:rounded-lg sm:p-6">
            <h2
              id="delete-member-title"
              className="text-lg font-semibold text-text"
            >
              Remove {getDisplayName(deletingProfile)}?
            </h2>
            <p className="mt-2 text-sm text-text-muted">
              {(policyCounts[deletingProfile.id] ?? 0) > 0
                ? `This will also delete ${formatPolicyCount(policyCounts[deletingProfile.id] ?? 0)} linked to this profile. This action cannot be undone.`
                : 'This profile will be permanently removed from your family list.'}
            </p>
            <div className="mt-5 flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={() => setDeletingProfile(null)}
                disabled={deleting}
                className="min-h-11"
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="destructive"
                onClick={() => void handleConfirmDelete()}
                disabled={deleting}
                className="min-h-11"
              >
                {deleting ? 'Removing...' : 'Remove profile'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
