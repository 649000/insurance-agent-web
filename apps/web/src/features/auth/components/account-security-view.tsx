'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Settings } from 'lucide-react';
import { SettingsNavTabs } from '@/components/settings-nav-tabs';
import { ConnectedAccountsCard } from '@/features/auth/components/connected-accounts-card';
import { EmailManagementCard } from '@/features/auth/components/email-management-card';
import { PasswordManagementCard } from '@/features/auth/components/password-management-card';
import { ReauthDialog } from '@/features/auth/components/reauth-dialog';
import { TwoFactorAuthCard } from '@/features/auth/components/two-factor-auth-card';
import { useAuth } from '@/features/auth/hooks/auth-context';
import { getAccountSecurityState } from '@/features/auth/services/auth-service';

interface PendingSensitiveAction {
  description: string;
  action: () => Promise<void>;
}

export function AccountSecurityView() {
  const router = useRouter();
  const { user, loading, refreshUser } = useAuth();
  const [pendingAction, setPendingAction] =
    React.useState<PendingSensitiveAction | null>(null);

  React.useEffect(() => {
    if (!loading && !user) {
      router.replace('/login');
    }
  }, [loading, user, router]);

  const handleRequireReauth = React.useCallback(
    (description: string, action: () => Promise<void>) => {
      setPendingAction({ description, action });
    },
    [],
  );

  const handleReauthSuccess = React.useCallback(async () => {
    const actionToRun = pendingAction?.action;
    setPendingAction(null);
    if (actionToRun) {
      await actionToRun();
    }
  }, [pendingAction]);

  const handleRefreshState = React.useCallback(async () => {
    await refreshUser();
  }, [refreshUser]);

  if (loading || !user) {
    return (
      <div className="mx-auto max-w-2xl space-y-4">
        <div className="h-8 w-48 animate-pulse rounded-md bg-muted" />
        <div className="h-44 animate-pulse rounded-xl bg-muted" />
        <div className="h-44 animate-pulse rounded-xl bg-muted" />
      </div>
    );
  }

  const securityState = getAccountSecurityState(user);

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="space-y-2">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors py-1"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to portfolio
        </Link>
        <div className="flex items-center gap-2">
          <Settings className="h-6 w-6 text-primary" aria-hidden="true" />
          <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        </div>
        <p className="text-sm text-muted-foreground">
          Manage your account profile, preferences, and how you sign in.
        </p>
      </div>

      <SettingsNavTabs />

      <PasswordManagementCard
        hasPasswordProvider={securityState.hasPasswordProvider}
        onRequireReauth={handleRequireReauth}
        onUpdated={handleRefreshState}
      />

      <EmailManagementCard
        currentEmail={securityState.email}
        emailVerified={securityState.emailVerified}
        onRequireReauth={handleRequireReauth}
      />

      <ConnectedAccountsCard
        hasGoogleProvider={securityState.hasGoogleProvider}
        canUnlinkGoogle={securityState.canUnlinkGoogle}
        onUpdated={handleRefreshState}
      />

      <TwoFactorAuthCard
        emailVerified={securityState.emailVerified}
        totpEnrolled={securityState.totpEnrolled}
        totpFactor={securityState.totpFactor}
        onRequireReauth={handleRequireReauth}
        onUpdated={handleRefreshState}
      />

      <ReauthDialog
        open={Boolean(pendingAction)}
        description={
          pendingAction?.description ??
          'Please confirm your identity to continue.'
        }
        hasPasswordProvider={securityState.hasPasswordProvider}
        hasGoogleProvider={securityState.hasGoogleProvider}
        onSuccess={handleReauthSuccess}
        onCancel={() => setPendingAction(null)}
      />
    </div>
  );
}
