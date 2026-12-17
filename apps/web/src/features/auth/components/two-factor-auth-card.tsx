'use client';

import * as React from 'react';
import type { MultiFactorInfo } from 'firebase/auth';
import QRCode from 'qrcode';
import { Check, Copy, ShieldCheck } from 'lucide-react';
import { totpCodeSchema } from '@insurance-agent/shared';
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
  completeTotpEnrollment,
  disableTotpMfa,
  resendVerificationEmail,
  startTotpEnrollment,
  type TotpSetupSession,
} from '@/features/auth/services/auth-service';

interface TwoFactorAuthCardProps {
  emailVerified: boolean;
  totpEnrolled: boolean;
  totpFactor: MultiFactorInfo | null;
  onRequireReauth: (
    description: string,
    action: () => Promise<void>,
  ) => void;
  onUpdated: () => Promise<void>;
}

export function TwoFactorAuthCard({
  emailVerified,
  totpEnrolled,
  totpFactor,
  onRequireReauth,
  onUpdated,
}: TwoFactorAuthCardProps) {
  const [setupSession, setSetupSession] =
    React.useState<TotpSetupSession | null>(null);
  const [qrDataUrl, setQrDataUrl] = React.useState<string | null>(null);
  const [code, setCode] = React.useState('');
  const [copied, setCopied] = React.useState(false);
  const [fieldError, setFieldError] = React.useState<string | null>(null);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const [successMessage, setSuccessMessage] = React.useState<string | null>(
    null,
  );
  const [busy, setBusy] = React.useState(false);

  React.useEffect(() => {
    let active = true;
    if (!setupSession) {
      setQrDataUrl(null);
      return;
    }

    QRCode.toDataURL(setupSession.qrCodeUri, {
      width: 192,
      margin: 1,
    })
      .then((url) => {
        if (active) {
          setQrDataUrl(url);
        }
      })
      .catch(() => {
        if (active) {
          setQrDataUrl(null);
        }
      });

    return () => {
      active = false;
    };
  }, [setupSession]);

  const handleStartSetup = () => {
    setErrorMessage(null);
    setSuccessMessage(null);
    setFieldError(null);

    onRequireReauth(
      'Re-authenticate before setting up two-factor authentication.',
      async () => {
        setBusy(true);
        try {
          const session = await startTotpEnrollment();
          setSetupSession(session);
          setCode('');
        } catch (error) {
          setErrorMessage(
            error instanceof AuthServiceError
              ? error.message
              : 'Unable to start two-factor authentication setup.',
          );
        } finally {
          setBusy(false);
        }
      },
    );
  };

  const handleVerifyEnrollment = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();
    if (!setupSession) return;

    setFieldError(null);
    setErrorMessage(null);
    setSuccessMessage(null);

    const parsed = totpCodeSchema.safeParse({ code });
    if (!parsed.success) {
      setFieldError(
        parsed.error.issues[0]?.message ??
          'Please enter a valid 6-digit authenticator code',
      );
      return;
    }

    setBusy(true);
    try {
      await completeTotpEnrollment(setupSession.secret, parsed.data.code);
      setSetupSession(null);
      setCode('');
      await onUpdated();
      setSuccessMessage('Two-factor authentication is now enabled.');
    } catch (error) {
      setErrorMessage(
        error instanceof AuthServiceError
          ? error.message
          : 'Unable to verify your 6-digit code. Ensure your device time is set to automatic and try again.',
      );
    } finally {
      setBusy(false);
    }
  };

  const handleDisable2FA = () => {
    if (!totpFactor) return;
    setErrorMessage(null);
    setSuccessMessage(null);

    onRequireReauth(
      'Re-authenticate to turn off two-factor authentication.',
      async () => {
        setBusy(true);
        try {
          await disableTotpMfa(totpFactor);
          await onUpdated();
          setSuccessMessage('Two-factor authentication has been turned off.');
        } catch (error) {
          setErrorMessage(
            error instanceof AuthServiceError
              ? error.message
              : 'Unable to turn off two-factor authentication.',
          );
        } finally {
          setBusy(false);
        }
      },
    );
  };

  const handleResendVerification = async () => {
    setBusy(true);
    setErrorMessage(null);
    try {
      await resendVerificationEmail();
      setSuccessMessage('Verification email sent. Please check your inbox.');
    } catch (error) {
      setErrorMessage(
        error instanceof AuthServiceError
          ? error.message
          : 'Unable to send verification email.',
      );
    } finally {
      setBusy(false);
    }
  };

  const handleCopySecret = async () => {
    if (!setupSession?.secretKey || typeof navigator === 'undefined') return;
    try {
      await navigator.clipboard.writeText(setupSession.secretKey);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle className="flex items-center gap-2 text-lg">
            <ShieldCheck className="h-4 w-4 text-primary" aria-hidden="true" />
            Two-Factor Authentication (2FA)
          </CardTitle>
          <Badge variant={totpEnrolled ? 'default' : 'outline'}>
            {totpEnrolled ? '2FA Enabled' : '2FA Disabled'}
          </Badge>
        </div>
        <CardDescription>
          Protect your account with a 6-digit code from Google Authenticator,
          1Password, or another TOTP authenticator app.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {!totpEnrolled && !emailVerified && (
          <Alert>
            <AlertDescription className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <span>
                Please verify your email address before enabling two-factor
                authentication.
              </span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="min-h-10 shrink-0"
                onClick={handleResendVerification}
                disabled={busy}
              >
                Resend verification email
              </Button>
            </AlertDescription>
          </Alert>
        )}

        {totpEnrolled ? (
          <div className="flex flex-col gap-3 rounded-lg border p-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-medium">Authenticator app active</p>
              <p className="text-xs text-muted-foreground">
                You will be asked for a 6-digit code when signing in.
              </p>
            </div>
            <Button
              type="button"
              variant="destructive"
              className="w-full sm:w-auto min-h-11"
              onClick={handleDisable2FA}
              disabled={busy}
            >
              {busy ? 'Turning off...' : 'Turn off 2FA'}
            </Button>
          </div>
        ) : setupSession ? (
          <form
            onSubmit={handleVerifyEnrollment}
            className="space-y-4 rounded-lg border p-4"
            noValidate
          >
            <div className="space-y-2">
              <p className="text-sm font-medium">
                1. Scan this QR code or enter the setup key in your
                authenticator app
              </p>
              <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
                {qrDataUrl && (
                  <img
                    src={qrDataUrl}
                    alt="Authenticator app QR code"
                    width={180}
                    height={180}
                    className="rounded-md border bg-white p-2"
                  />
                )}
                <div className="w-full space-y-2">
                  <p className="text-xs text-muted-foreground">
                    Manual setup key
                  </p>
                  <div className="flex items-center gap-2">
                    <code className="flex-1 break-all rounded bg-muted px-2.5 py-2 font-mono text-xs">
                      {setupSession.secretKey}
                    </code>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="min-h-10 shrink-0"
                      onClick={handleCopySecret}
                      aria-label="Copy setup key"
                    >
                      {copied ? (
                        <Check className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Copy className="h-4 w-4" aria-hidden="true" />
                      )}
                    </Button>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="totp-enroll-code">
                2. Enter the 6-digit verification code
              </Label>
              <Input
                id="totp-enroll-code"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                placeholder="123456"
                value={code}
                onChange={(e) =>
                  setCode(e.target.value.replace(/\D/g, '').slice(0, 6))
                }
                disabled={busy}
                aria-invalid={Boolean(fieldError)}
                className="min-h-11 tracking-widest font-mono text-center text-base max-w-xs"
              />
              {fieldError && (
                <p className="text-xs text-destructive" role="alert">
                  {fieldError}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              <Button
                type="submit"
                className="w-full sm:w-auto min-h-11"
                disabled={busy}
              >
                {busy ? 'Verifying...' : 'Verify & enable 2FA'}
              </Button>
              <Button
                type="button"
                variant="outline"
                className="w-full sm:w-auto min-h-11"
                onClick={() => {
                  setSetupSession(null);
                  setCode('');
                  setFieldError(null);
                }}
                disabled={busy}
              >
                Cancel
              </Button>
            </div>
          </form>
        ) : (
          <Button
            type="button"
            className="w-full sm:w-auto min-h-11"
            onClick={handleStartSetup}
            disabled={busy || !emailVerified}
          >
            {busy ? 'Preparing setup...' : 'Enable 2FA'}
          </Button>
        )}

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
      </CardContent>
    </Card>
  );
}
