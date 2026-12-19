'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import type { User } from 'firebase/auth';
import { Trash2, X } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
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
import { deleteCurrentAccount } from '@/features/auth/services/auth-service';
import { deleteAllUserData } from '@/features/profile/services/profile-service';
import { THEME_STORAGE_KEY } from '@/features/profile/services/theme-utils';

export interface DeleteAccountCardProps {
  user: User;
  onRequireReauth: (description: string, action: () => Promise<void>) => void;
}

const CONFIRM_KEYWORD = 'DELETE';

export function DeleteAccountCard({
  user,
  onRequireReauth,
}: DeleteAccountCardProps) {
  const router = useRouter();
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [confirmText, setConfirmText] = React.useState('');
  const [deleting, setDeleting] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!dialogOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !deleting) {
        setDialogOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [dialogOpen, deleting]);

  const openDialog = () => {
    setConfirmText('');
    setErrorMessage(null);
    setDialogOpen(true);
  };

  const executeDeletion = async () => {
    setDeleting(true);
    setErrorMessage(null);

    try {
      const token = await user.getIdToken(true);
      // Delete database records first while the Firebase ID token is still valid.
      // If this fails, abort so the user is not locked out of retrying.
      await deleteAllUserData(user.uid, token);
      await deleteCurrentAccount(user);

      try {
        localStorage.removeItem(THEME_STORAGE_KEY);
      } catch {
        // Ignore storage errors in restricted environments
      }

      setDialogOpen(false);
      router.replace('/');
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Unable to delete your account right now. Please try again.',
      );
    } finally {
      setDeleting(false);
    }
  };

  const handleConfirmSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (confirmText !== CONFIRM_KEYWORD || deleting) {
      return;
    }

    setDialogOpen(false);
    onRequireReauth(
      'Confirm your identity to permanently delete your account and all data.',
      executeDeletion,
    );
  };

  const isConfirmed = confirmText === CONFIRM_KEYWORD;

  return (
    <Card className="border-not-covered-edge/40">
      <CardHeader>
        <CardTitle className="text-lg text-not-covered-text">
          Delete account
        </CardTitle>
        <CardDescription>
          Permanently remove your account, profile, family members (including
          archived), and all policies. This action cannot be undone.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {errorMessage && (
          <Alert variant="destructive">
            <AlertDescription>{errorMessage}</AlertDescription>
          </Alert>
        )}

        <Button
          type="button"
          variant="destructive"
          onClick={openDialog}
          disabled={deleting}
          className="w-full sm:w-auto min-h-11"
        >
          <Trash2 className="mr-1.5 h-4 w-4 shrink-0" aria-hidden="true" />
          {deleting ? 'Deleting account...' : 'Delete account'}
        </Button>
      </CardContent>

      {dialogOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-account-dialog-title"
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4"
        >
          <div className="w-full max-w-md rounded-t-xl border border-border bg-surface-raised p-5 shadow-xl sm:rounded-lg sm:p-6">
            <div className="flex items-center justify-between gap-2 border-b border-border pb-3">
              <h2
                id="delete-account-dialog-title"
                className="text-lg font-semibold text-text"
              >
                Delete your account?
              </h2>
              <button
                type="button"
                onClick={() => setDialogOpen(false)}
                aria-label="Close dialog"
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg text-text-muted transition-colors hover:bg-primary-subtle hover:text-text"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <form
              onSubmit={handleConfirmSubmit}
              noValidate
              className="mt-4 space-y-4"
            >
              <p className="text-sm text-text-muted">
                All of your data — including your profile, family profiles, and
                linked policies — will be permanently deleted. Type{' '}
                <strong className="font-semibold text-text">DELETE</strong> to
                continue.
              </p>

              <div className="space-y-1.5">
                <Label htmlFor="confirm-delete-input">Confirmation</Label>
                <Input
                  id="confirm-delete-input"
                  type="text"
                  autoComplete="off"
                  value={confirmText}
                  onChange={(e) => setConfirmText(e.target.value)}
                  placeholder="Type DELETE"
                  className="min-h-11"
                />
              </div>

              <div className="flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:justify-end">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setDialogOpen(false)}
                  className="min-h-11"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="destructive"
                  disabled={!isConfirmed}
                  className="min-h-11"
                >
                  Continue to delete
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Card>
  );
}
