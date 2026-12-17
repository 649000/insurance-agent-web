'use client';

import * as React from 'react';
import { Link2, ShieldAlert } from 'lucide-react';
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
import {
  AuthServiceError,
  linkGoogleAccount,
  unlinkGoogleAccount,
} from '@/features/auth/services/auth-service';

interface ConnectedAccountsCardProps {
  hasGoogleProvider: boolean;
  canUnlinkGoogle: boolean;
  onUpdated: () => Promise<void>;
}

export function ConnectedAccountsCard({
  hasGoogleProvider,
  canUnlinkGoogle,
  onUpdated,
}: ConnectedAccountsCardProps) {
  const [busy, setBusy] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const [successMessage, setSuccessMessage] = React.useState<string | null>(
    null,
  );

  const handleLinkGoogle = async () => {
    setBusy(true);
    setErrorMessage(null);
    setSuccessMessage(null);
    try {
      const result = await linkGoogleAccount();
      if (result === 'success') {
        await onUpdated();
        setSuccessMessage('Google account connected.');
      }
    } catch (error) {
      setErrorMessage(
        error instanceof AuthServiceError
          ? error.message
          : 'Unable to link your Google account. Please try again.',
      );
    } finally {
      setBusy(false);
    }
  };

  const handleUnlinkGoogle = async () => {
    setBusy(true);
    setErrorMessage(null);
    setSuccessMessage(null);
    try {
      await unlinkGoogleAccount();
      await onUpdated();
      setSuccessMessage('Google account disconnected.');
    } catch (error) {
      setErrorMessage(
        error instanceof AuthServiceError
          ? error.message
          : 'Unable to unlink your Google account. Please try again.',
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Link2 className="h-4 w-4 text-primary" aria-hidden="true" />
            Connected accounts
          </CardTitle>
          <Badge variant={hasGoogleProvider ? 'default' : 'outline'}>
            {hasGoogleProvider ? 'Google connected' : 'Google not connected'}
          </Badge>
        </div>
        <CardDescription>
          Connect or disconnect Google sign-in for your KiteCover SG account.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-col gap-3 rounded-lg border p-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium">Google</p>
            <p className="text-xs text-muted-foreground">
              {hasGoogleProvider
                ? 'One-click Google sign-in is enabled for this account.'
                : 'Link Google to sign in with your Google account.'}
            </p>
          </div>

          {hasGoogleProvider ? (
            <Button
              type="button"
              variant="outline"
              className="w-full sm:w-auto min-h-11"
              onClick={handleUnlinkGoogle}
              disabled={busy || !canUnlinkGoogle}
            >
              {busy ? 'Unlinking...' : 'Unlink Google'}
            </Button>
          ) : (
            <Button
              type="button"
              variant="outline"
              className="w-full sm:w-auto min-h-11"
              onClick={handleLinkGoogle}
              disabled={busy}
            >
              {busy ? 'Connecting...' : 'Link Google account'}
            </Button>
          )}
        </div>

        {hasGoogleProvider && !canUnlinkGoogle && (
          <Alert>
            <ShieldAlert className="h-4 w-4" aria-hidden="true" />
            <AlertDescription>
              Safety lock: Please set a password above before unlinking Google
              so you do not lock yourself out permanently.
            </AlertDescription>
          </Alert>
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
