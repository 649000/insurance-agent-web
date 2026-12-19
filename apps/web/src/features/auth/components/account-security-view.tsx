'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { SettingsNavTabs } from '@/components/settings-nav-tabs';
import { ConnectedAccountsCard } from '@/features/auth/components/connected-accounts-card';
import { DeleteAccountCard } from '@/features/auth/components/delete-account-card';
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
      <div className="space-y-6">
        <div className="h-9 w-40 animate-pulse rounded-lg bg-primary-subtle" />
        <div className="h-44 animate-pulse rounded-lg border border-border bg-surface-raised" />
        <div className="h-44 animate-pulse rounded-lg border border-border bg-surface-raised" />
      </div>
    );
  }

  const securityState = getAccountSecurityState(user);

  return (
    <div className="space-y-6 sm:space-y-7">
      <header className="space-y-1">
        <h1 className="text-[28px] font-semibold leading-tight tracking-tight text-text sm:text-[32px]">
          Settings
        </h1>
        <p className="text-base text-text-muted">
          Manage your account profile, preferences, and how you sign in.
        </p>
      </header>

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

      <DeleteAccountCard
        user={user}
        onRequireReauth={handleRequireReauth}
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
