'use client';

import * as React from 'react';
import { Lock } from 'lucide-react';
import { reauthenticatePasswordSchema } from '@insurance-agent/shared';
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
  reauthenticateWithGoogle,
  reauthenticateWithPassword,
} from '@/features/auth/services/auth-service';

interface ReauthDialogProps {
  open: boolean;
  title?: string;
  description: string;
  hasPasswordProvider: boolean;
  hasGoogleProvider: boolean;
  onSuccess: () => void | Promise<void>;
  onCancel: () => void;
}

export function ReauthDialog({
  open,
  title = 'Confirm your identity',
  description,
  hasPasswordProvider,
  hasGoogleProvider,
  onSuccess,
  onCancel,
}: ReauthDialogProps) {
  const [password, setPassword] = React.useState('');
  const [fieldError, setFieldError] = React.useState<string | null>(null);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);

  React.useEffect(() => {
    if (!open) {
      setPassword('');
      setFieldError(null);
      setErrorMessage(null);
      setSubmitting(false);
    }
  }, [open]);

  if (!open) {
    return null;
  }

  const handlePasswordSubmit = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();
    setFieldError(null);
    setErrorMessage(null);

    const parsed = reauthenticatePasswordSchema.safeParse({ password });
    if (!parsed.success) {
      setFieldError(
        parsed.error.issues[0]?.message ?? 'Please enter your current password',
      );
      return;
    }

    setSubmitting(true);
    try {
      await reauthenticateWithPassword(parsed.data.password);
      await onSuccess();
    } catch (error) {
      setErrorMessage(
        error instanceof AuthServiceError
          ? error.message
          : 'Unable to verify your password. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleReauth = async () => {
    setErrorMessage(null);
    setSubmitting(true);
    try {
      const result = await reauthenticateWithGoogle();
      if (result === 'success') {
        await onSuccess();
      }
    } catch (error) {
      setErrorMessage(
        error instanceof AuthServiceError
          ? error.message
          : 'Unable to verify with Google. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reauth-dialog-title"
    >
      <Card className="w-full max-w-md shadow-lg">
        <CardHeader>
          <CardTitle
            id="reauth-dialog-title"
            className="flex items-center gap-2 text-lg"
          >
            <Lock className="h-4 w-4 text-primary" aria-hidden="true" />
            {title}
          </CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {hasPasswordProvider && (
            <form
              onSubmit={handlePasswordSubmit}
              className="space-y-4"
              noValidate
            >
              <div className="space-y-2">
                <Label htmlFor="reauth-password">Current password</Label>
                <Input
                  id="reauth-password"
                  type="password"
                  autoComplete="current-password"
                  placeholder="Enter your current password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={submitting}
                  aria-invalid={Boolean(fieldError)}
                  className="min-h-11"
                />
                {fieldError && (
                  <p className="text-xs text-destructive" role="alert">
                    {fieldError}
                  </p>
                )}
              </div>

              <Button
                type="submit"
                className="w-full min-h-11"
                disabled={submitting}
              >
                {submitting ? 'Verifying...' : 'Confirm with password'}
              </Button>
            </form>
          )}

          {hasPasswordProvider && hasGoogleProvider && (
            <div className="relative flex items-center py-1">
              <div className="flex-grow border-t border-border" />
              <span className="mx-3 shrink-0 text-xs uppercase text-muted-foreground">
                Or
              </span>
              <div className="flex-grow border-t border-border" />
            </div>
          )}

          {hasGoogleProvider && (
            <Button
              type="button"
              variant={hasPasswordProvider ? 'outline' : 'default'}
              className="w-full min-h-11"
              onClick={handleGoogleReauth}
              disabled={submitting}
            >
              {submitting ? 'Verifying...' : 'Confirm with Google'}
            </Button>
          )}

          {errorMessage && (
            <Alert variant="destructive">
              <AlertDescription>{errorMessage}</AlertDescription>
            </Alert>
          )}

          <Button
            type="button"
            variant="ghost"
            className="w-full min-h-11"
            onClick={onCancel}
            disabled={submitting}
          >
            Cancel
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
