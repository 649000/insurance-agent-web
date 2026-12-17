'use client';

import * as React from 'react';
import type { MultiFactorResolver } from 'firebase/auth';
import { ShieldCheck } from 'lucide-react';
import { totpCodeSchema } from '@insurance-agent/shared';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  AuthServiceError,
  resolveTotpSignIn,
} from '@/features/auth/services/auth-service';

interface MfaChallengeFormProps {
  resolver: MultiFactorResolver;
  onSuccess: () => void;
  onCancel: () => void;
}

export function MfaChallengeForm({
  resolver,
  onSuccess,
  onCancel,
}: MfaChallengeFormProps) {
  const [code, setCode] = React.useState('');
  const [fieldError, setFieldError] = React.useState<string | null>(null);
  const [formError, setFormError] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFieldError(null);
    setFormError(null);

    const parsed = totpCodeSchema.safeParse({ code });
    if (!parsed.success) {
      setFieldError(
        parsed.error.issues[0]?.message ??
          'Please enter a valid 6-digit authenticator code',
      );
      return;
    }

    setSubmitting(true);
    try {
      await resolveTotpSignIn(resolver, parsed.data.code);
      onSuccess();
    } catch (error) {
      setFormError(
        error instanceof AuthServiceError
          ? error.message
          : 'Invalid 6-digit authenticator code. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <div className="rounded-lg border bg-muted/40 p-3 text-sm space-y-1">
        <div className="flex items-center gap-2 font-medium">
          <ShieldCheck className="h-4 w-4 text-primary" aria-hidden="true" />
          Two-Factor Authentication Required
        </div>
        <p className="text-xs text-muted-foreground">
          Enter the 6-digit verification code from your authenticator app to
          complete sign-in.
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="mfa-totp-code">6-digit authenticator code</Label>
        <Input
          id="mfa-totp-code"
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          placeholder="123456"
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
          disabled={submitting}
          aria-invalid={Boolean(fieldError)}
          className="min-h-11 tracking-widest font-mono text-center text-base"
        />
        {fieldError && (
          <p className="text-xs text-destructive" role="alert">
            {fieldError}
          </p>
        )}
      </div>

      {formError && (
        <Alert variant="destructive">
          <AlertDescription>{formError}</AlertDescription>
        </Alert>
      )}

      <div className="flex flex-col gap-2 sm:flex-row">
        <Button
          type="submit"
          size="lg"
          className="w-full min-h-11"
          disabled={submitting}
        >
          {submitting ? 'Verifying...' : 'Verify & sign in'}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="lg"
          className="w-full sm:w-auto min-h-11"
          onClick={onCancel}
          disabled={submitting}
        >
          Back
        </Button>
      </div>
    </form>
  );
}
