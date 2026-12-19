'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Pencil,
  Plus,
  Settings,
  Trash2,
  Users,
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
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { UserAvatar } from '@/components/ui/user-avatar';
import { useAuth } from '@/features/auth/hooks/auth-context';
import {
  createFamilyMember,
  deleteFamilyMember,
  getPolicyCountsByProfile,
  listFamilyProfiles,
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
      <div className="mx-auto max-w-2xl space-y-4">
        <div className="h-8 w-40 animate-pulse rounded-md bg-muted" />
        <div className="h-28 animate-pulse rounded-xl bg-muted" />
        <div className="h-28 animate-pulse rounded-xl bg-muted" />
      </div>
    );
  }

  const selfProfile = profiles.find((p) => p.relationship === 'SELF') ?? null;
  const dependants = profiles.filter((p) => p.relationship !== 'SELF');

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <Users className="h-6 w-6 text-primary" aria-hidden="true" />
            <h1 className="text-2xl font-bold tracking-tight">Family</h1>
          </div>
          <p className="text-sm text-muted-foreground">
            Track policies for yourself and the people you look after. Only a
            nickname is needed — no legal full names or NRIC/FIN numbers.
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
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {loading ? (
        <div className="space-y-3">
          <div className="h-24 animate-pulse rounded-xl bg-muted" />
          <div className="h-24 animate-pulse rounded-xl bg-muted" />
        </div>
      ) : (
        <div className="space-y-4">
          {selfProfile && (
            <Card>
              <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-center gap-3.5">
                  <UserAvatar
                    name={getDisplayName(selfProfile)}
                    avatarUrl={selfProfile.avatarUrl ?? user.photoURL}
                    size="md"
                  />
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="truncate text-base font-semibold text-text">
                        {getDisplayName(selfProfile)}
                      </span>
                      <Badge variant="secondary">You</Badge>
                    </div>
                    <p className="text-xs text-text-muted">
                      {formatPolicyCount(policyCounts[selfProfile.id] ?? 0)}
                      {selfProfile.dateOfBirth
                        ? ` · Born ${formatSgDate(selfProfile.dateOfBirth)}`
                        : ''}
                    </p>
                  </div>
                </div>

                <Link
                  href="/settings"
                  className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg border border-border-strong bg-surface-raised px-3.5 py-2 text-sm font-semibold text-text no-underline transition-colors hover:border-primary hover:bg-primary-subtle hover:text-primary"
                >
                  <Settings className="h-4 w-4" aria-hidden="true" />
                  <span>Edit in Settings</span>
                </Link>
              </CardContent>
            </Card>
          )}

          {dependants.length === 0 ? (
            <Card>
              <CardHeader className="text-center">
                <CardTitle className="text-base">
                  No family members added yet
                </CardTitle>
                <CardDescription>
                  Add a spouse, child, parent, or dependant using just a
                  nickname to organise their policies separately.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex justify-center pb-6">
                <Button
                  type="button"
                  variant="outline"
                  onClick={openAddDialog}
                  className="min-h-11"
                >
                  <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" />
                  Add your first member
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {dependants.map((member) => {
                const name = getDisplayName(member);
                const count = policyCounts[member.id] ?? 0;

                return (
                  <Card key={member.id}>
                    <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex min-w-0 items-center gap-3.5">
                        <UserAvatar name={name} size="md" />
                        <div className="min-w-0 space-y-0.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="truncate text-base font-semibold text-text">
                              {name}
                            </span>
                            <Badge variant="outline">
                              {RELATIONSHIP_LABELS[member.relationship]}
                            </Badge>
                          </div>
                          <p className="text-xs text-text-muted">
                            {formatPolicyCount(count)}
                            {member.dateOfBirth
                              ? ` · Born ${formatSgDate(member.dateOfBirth)}`
                              : ''}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => openEditDialog(member)}
                          aria-label={`Edit ${name}`}
                          className="min-h-11 flex-1 sm:flex-none"
                        >
                          <Pencil className="mr-1.5 h-4 w-4" aria-hidden="true" />
                          Edit
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => setDeletingProfile(member)}
                          aria-label={`Remove ${name}`}
                          className="min-h-11 flex-1 border-not-covered-edge/40 text-not-covered-text hover:bg-not-covered-bg hover:text-not-covered-text sm:flex-none"
                        >
                          <Trash2 className="mr-1.5 h-4 w-4" aria-hidden="true" />
                          Remove
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      )}

      {dialogOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="family-dialog-title"
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4"
        >
          <div className="w-full max-w-md rounded-t-2xl border border-border bg-surface-raised p-6 shadow-xl sm:rounded-xl">
            <div className="flex items-center justify-between gap-2 pb-4">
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
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-text-muted hover:bg-primary-subtle hover:text-text"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSaveMember} noValidate className="space-y-4">
              <div className="space-y-2">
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
                {fieldErrors.nickname ? (
                  <p role="alert" className="text-xs text-not-covered-text">
                    {fieldErrors.nickname}
                  </p>
                ) : (
                  <p className="text-xs text-text-muted">
                    No legal full name needed — just a label you recognise.
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="member-relationship">Relationship</Label>
                <select
                  id="member-relationship"
                  name="relationship"
                  value={relationship}
                  onChange={(e) =>
                    setRelationship(e.target.value as DependentRelationship)
                  }
                  disabled={submitting}
                  className="flex min-h-11 w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {DEPENDENT_RELATIONSHIPS.map((option) => (
                    <option key={option} value={option}>
                      {RELATIONSHIP_LABELS[option]}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="member-dob">
                  Birthday{' '}
                  <span className="font-normal text-muted-foreground">
                    (optional)
                  </span>
                </Label>
                <Input
                  id="member-dob"
                  name="dateOfBirth"
                  type="date"
                  value={dateOfBirth}
                  onChange={(e) => setDateOfBirth(e.target.value)}
                  aria-invalid={Boolean(fieldErrors.dateOfBirth)}
                  disabled={submitting}
                  className="min-h-11"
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

              <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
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

      {deletingProfile && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-member-title"
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4"
        >
          <div className="w-full max-w-md rounded-t-2xl border border-border bg-surface-raised p-6 shadow-xl sm:rounded-xl">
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
            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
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
