'use client';

import * as React from 'react';
import Link from 'next/link';
import { passwordResetSchema } from '@insurance-agent/shared';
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
  requestPasswordReset,
} from '@/features/auth/services/auth-service';

export function ForgotPasswordForm() {
  const [email, setEmail] = React.useState('');
  const [fieldError, setFieldError] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [confirmation, setConfirmation] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFieldError(null);
    setError(null);
    setConfirmation(null);

    const parsed = passwordResetSchema.safeParse({ email });
    if (!parsed.success) {
      setFieldError(
        parsed.error.issues[0]?.message ?? 'Please enter a valid email address',
      );
      return;
    }

    setSubmitting(true);
    try {
      const result = await requestPasswordReset(parsed.data.email);
      setConfirmation(result.message);
    } catch (err) {
      setError(
        err instanceof AuthServiceError
          ? err.message
          : 'Unable to process your password reset request. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex w-full max-w-[420px] flex-col items-center gap-4">
      <Card className="w-full px-0 py-0 sm:px-0 sm:py-0">
        <div className="flex flex-col gap-5 px-4 py-6 sm:px-6 sm:py-8">
          <CardHeader className="space-y-1 p-0">
            <CardTitle className="text-[1.75rem] leading-[1.2] tracking-tight sm:text-2xl">
              Reset Password
            </CardTitle>
            <CardDescription className="text-base leading-relaxed">
              Enter the email address for your account and we&apos;ll send you a
              reset link if an account exists.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-5 p-0">
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div className="space-y-1.5">
                <Label htmlFor="reset-email">Email address</Label>
                <Input
                  id="reset-email"
                  type="email"
                  autoComplete="email"
                  inputMode="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={submitting}
                  aria-invalid={Boolean(fieldError)}
                  aria-describedby={
                    fieldError ? 'reset-email-error' : undefined
                  }
                />
                {fieldError && (
                  <p
                    id="reset-email-error"
                    className="text-sm text-not-covered-text"
                    role="alert"
                  >
                    {fieldError}
                  </p>
                )}
              </div>

              {error && (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              {confirmation && (
                <Alert variant="success">
                  <AlertDescription>{confirmation}</AlertDescription>
                </Alert>
              )}

              <Button
                type="submit"
                size="lg"
                className="w-full"
                disabled={submitting}
              >
                {submitting ? 'Sending link...' : 'Send reset link'}
              </Button>
            </form>

            <p className="text-center text-sm text-text-muted">
              Remembered it?{' '}
              <Link
                href="/login"
                className="font-semibold text-primary hover:underline"
              >
                Back to sign in
              </Link>
            </p>
          </CardContent>
        </div>
      </Card>
    </div>
  );
}
