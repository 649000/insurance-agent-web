'use client';

import * as React from 'react';
import { CheckCircle2, AlertTriangle, RefreshCw, Mail } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/features/auth/hooks/auth-context';
import {
  AuthServiceError,
  resendVerificationEmail,
} from '@/features/auth/services/auth-service';

export function EmailVerificationBadge() {
  const { user, emailVerified, refreshUser } = useAuth();
  const [sending, setSending] = React.useState(false);
  const [refreshing, setRefreshing] = React.useState(false);
  const [feedback, setFeedback] = React.useState<string | null>(null);

  if (!user) {
    return null;
  }

  const handleResend = async () => {
    setSending(true);
    setFeedback(null);
    try {
      await resendVerificationEmail(user);
      setFeedback('Verification email sent. Check your inbox.');
    } catch (error) {
      setFeedback(
        error instanceof AuthServiceError
          ? error.message
          : 'Unable to send verification email.',
      );
    } finally {
      setSending(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    setFeedback(null);
    try {
      const updated = await refreshUser();
      if (updated?.emailVerified) {
        setFeedback('Email verified.');
      } else {
        setFeedback('Still awaiting verification.');
      }
    } finally {
      setRefreshing(false);
    }
  };

  if (emailVerified) {
    return (
      <Badge
        variant="outline"
        className="border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 gap-1"
      >
        <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
        <span>Verified</span>
      </Badge>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <Badge
        variant="outline"
        className="border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-300 gap-1"
      >
        <AlertTriangle className="h-3 w-3" aria-hidden="true" />
        <span>Not verified</span>
      </Badge>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={handleResend}
        disabled={sending}
        className="h-8 px-2 text-xs"
      >
        <Mail className="mr-1 h-3 w-3" aria-hidden="true" />
        {sending ? 'Sending...' : 'Resend'}
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={handleRefresh}
        disabled={refreshing}
        aria-label="Refresh verification status"
        className="h-8 px-2 text-xs"
      >
        <RefreshCw
          className={`h-3 w-3 ${refreshing ? 'animate-spin' : ''}`}
          aria-hidden="true"
        />
      </Button>
      {feedback && (
        <span className="text-xs text-muted-foreground" role="status">
          {feedback}
        </span>
      )}
    </div>
  );
}
