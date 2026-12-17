'use client';

import * as React from 'react';
import type { AuthCredential } from 'firebase/auth';
import { accountLinkSchema } from '@insurance-agent/shared';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  AuthServiceError,
  linkGoogleWithPassword,
} from '@/features/auth/services/auth-service';

interface AccountCollisionFormProps {
  email: string;
  pendingCredential: AuthCredential;
  onSuccess: () => void;
  onCancel: () => void;
}

export function AccountCollisionForm({
  email,
  pendingCredential,
  onSuccess,
  onCancel,
}: AccountCollisionFormProps) {
  const [password, setPassword] = React.useState('');
  const [error, setError] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    const parsed = accountLinkSchema.safeParse({ password });
    if (!parsed.success) {
      setError(
        parsed.error.issues[0]?.message ?? 'Please enter your existing password',
      );
      return;
    }

    setSubmitting(true);
    try {
      await linkGoogleWithPassword(email, parsed.data.password, pendingCredential);
      onSuccess();
    } catch (err) {
      setError(
        err instanceof AuthServiceError
          ? err.message
          : 'Unable to link your Google account. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      <Alert variant="warning">
        <AlertTitle>Existing account detected</AlertTitle>
        <AlertDescription>
          An account already exists for <strong>{email}</strong> using email and
          password. Enter your existing password below to connect your Google
          account.
        </AlertDescription>
      </Alert>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div className="space-y-2">
          <Label htmlFor="collision-password">Existing password</Label>
          <Input
            id="collision-password"
            type="password"
            autoComplete="current-password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={submitting}
          />
        </div>

        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <div className="flex flex-col gap-2 sm:flex-row">
          <Button
            type="submit"
            size="lg"
            className="w-full"
            disabled={submitting}
          >
            {submitting ? 'Linking account...' : 'Verify & link Google account'}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="lg"
            className="w-full sm:w-auto"
            onClick={onCancel}
            disabled={submitting}
          >
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
}
