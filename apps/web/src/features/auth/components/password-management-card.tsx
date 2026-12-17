'use client';

import * as React from 'react';
import { KeyRound } from 'lucide-react';
import { passwordUpdateSchema } from '@insurance-agent/shared';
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
import {
  AuthServiceError,
  setInitialPassword,
  updateUserPassword,
} from '@/features/auth/services/auth-service';

interface PasswordManagementCardProps {
  hasPasswordProvider: boolean;
  onRequireReauth: (
    description: string,
    action: () => Promise<void>,
  ) => void;
  onUpdated: () => Promise<void>;
}

export function PasswordManagementCard({
  hasPasswordProvider,
  onRequireReauth,
  onUpdated,
}: PasswordManagementCardProps) {
  const [newPassword, setNewPassword] = React.useState('');
  const [confirmPassword, setConfirmPassword] = React.useState('');
  const [fieldErrors, setFieldErrors] = React.useState<{
    newPassword?: string;
    confirmPassword?: string;
  }>({});
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const [successMessage, setSuccessMessage] = React.useState<string | null>(
    null,
  );
  const [submitting, setSubmitting] = React.useState(false);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFieldErrors({});
    setErrorMessage(null);
    setSuccessMessage(null);

    const parsed = passwordUpdateSchema.safeParse({
      newPassword,
      confirmPassword,
    });
    if (!parsed.success) {
      const nextErrors: { newPassword?: string; confirmPassword?: string } =
        {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0];
        if (field === 'newPassword' && !nextErrors.newPassword) {
          nextErrors.newPassword = issue.message;
        }
        if (field === 'confirmPassword' && !nextErrors.confirmPassword) {
          nextErrors.confirmPassword = issue.message;
        }
      }
      setFieldErrors(nextErrors);
      return;
    }

    const description = hasPasswordProvider
      ? 'Re-authenticate to update your account password.'
      : 'Re-authenticate with Google to set a password for your account.';

    onRequireReauth(description, async () => {
      setSubmitting(true);
      try {
        if (hasPasswordProvider) {
          await updateUserPassword(parsed.data.newPassword);
          setSuccessMessage('Your password has been updated.');
        } else {
          await setInitialPassword(parsed.data.newPassword);
          setSuccessMessage(
            'Password set. You can now sign in with either email/password or Google.',
          );
        }
        setNewPassword('');
        setConfirmPassword('');
        await onUpdated();
      } catch (error) {
        setErrorMessage(
          error instanceof AuthServiceError
            ? error.message
            : 'Unable to save your password. Please try again.',
        );
      } finally {
        setSubmitting(false);
      }
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <KeyRound className="h-4 w-4 text-primary" aria-hidden="true" />
          {hasPasswordProvider ? 'Change password' : 'Set a password'}
        </CardTitle>
        <CardDescription>
          {hasPasswordProvider
            ? 'Update your account password. Recent re-authentication is required.'
            : 'You currently sign in with Google. Set a password so you can also sign in with your email address.'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="space-y-2">
            <Label htmlFor="security-new-password">New password</Label>
            <Input
              id="security-new-password"
              type="password"
              autoComplete="new-password"
              placeholder="Minimum 8 characters"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              disabled={submitting}
              aria-invalid={Boolean(fieldErrors.newPassword)}
              className="min-h-11"
            />
            {fieldErrors.newPassword && (
              <p className="text-xs text-destructive" role="alert">
                {fieldErrors.newPassword}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="security-confirm-password">
              Confirm new password
            </Label>
            <Input
              id="security-confirm-password"
              type="password"
              autoComplete="new-password"
              placeholder="Re-enter your new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              disabled={submitting}
              aria-invalid={Boolean(fieldErrors.confirmPassword)}
              className="min-h-11"
            />
            {fieldErrors.confirmPassword && (
              <p className="text-xs text-destructive" role="alert">
                {fieldErrors.confirmPassword}
              </p>
            )}
          </div>

          {errorMessage && (
            <Alert variant="destructive">
              <AlertDescription>{errorMessage}</AlertDescription>
            </Alert>
          )}

          {successMessage && (
            <Alert>
              <AlertDescription>{successMessage}</AlertDescription>
            </Alert>
          )}

          <Button
            type="submit"
            className="w-full sm:w-auto min-h-11"
            disabled={submitting}
          >
            {submitting
              ? 'Saving...'
              : hasPasswordProvider
                ? 'Update password'
                : 'Set password'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
