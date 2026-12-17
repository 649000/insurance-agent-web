'use client';

import * as React from 'react';
import { Mail } from 'lucide-react';
import { changeEmailSchema } from '@insurance-agent/shared';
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
import {
  AuthServiceError,
  requestEmailChange,
} from '@/features/auth/services/auth-service';

interface EmailManagementCardProps {
  currentEmail: string;
  emailVerified: boolean;
  onRequireReauth: (
    description: string,
    action: () => Promise<void>,
  ) => void;
}

export function EmailManagementCard({
  currentEmail,
  emailVerified,
  onRequireReauth,
}: EmailManagementCardProps) {
  const [newEmail, setNewEmail] = React.useState('');
  const [fieldError, setFieldError] = React.useState<string | null>(null);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const [successMessage, setSuccessMessage] = React.useState<string | null>(
    null,
  );
  const [submitting, setSubmitting] = React.useState(false);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFieldError(null);
    setErrorMessage(null);
    setSuccessMessage(null);

    const parsed = changeEmailSchema.safeParse({ newEmail });
    if (!parsed.success) {
      setFieldError(
        parsed.error.issues[0]?.message ?? 'Please enter a valid email address',
      );
      return;
    }

    if (
      currentEmail &&
      parsed.data.newEmail.toLowerCase() === currentEmail.toLowerCase()
    ) {
      setFieldError('Please enter an email address different from your current one');
      return;
    }

    onRequireReauth(
      'Re-authenticate before sending a confirmation link to your new email address.',
      async () => {
        setSubmitting(true);
        try {
          await requestEmailChange(parsed.data.newEmail);
          setSuccessMessage(
            `Confirmation sent to ${parsed.data.newEmail}. Your email address will update once you click the verification link.`,
          );
          setNewEmail('');
        } catch (error) {
          setErrorMessage(
            error instanceof AuthServiceError
              ? error.message
              : 'Unable to send email change confirmation. Please try again.',
          );
        } finally {
          setSubmitting(false);
        }
      },
    );
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Mail className="h-4 w-4 text-primary" aria-hidden="true" />
            Email address
          </CardTitle>
          <Badge variant={emailVerified ? 'default' : 'secondary'}>
            {emailVerified ? 'Verified' : 'Not verified'}
          </Badge>
        </div>
        <CardDescription>
          Current email: <span className="font-medium text-foreground">{currentEmail}</span>
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="space-y-2">
            <Label htmlFor="security-new-email">New email address</Label>
            <Input
              id="security-new-email"
              type="email"
              autoComplete="email"
              placeholder="new-email@example.com"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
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
            {submitting ? 'Sending confirmation...' : 'Send confirmation email'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
