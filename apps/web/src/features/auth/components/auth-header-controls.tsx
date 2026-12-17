'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { LogOut, LogIn, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { EmailVerificationBadge } from '@/features/auth/components/email-verification-badge';
import { useAuth } from '@/features/auth/hooks/auth-context';

export function AuthHeaderControls() {
  const router = useRouter();
  const { user, loading, signOut } = useAuth();
  const [signingOut, setSigningOut] = React.useState(false);

  if (loading) {
    return (
      <div
        className="h-8 w-20 animate-pulse rounded-md bg-muted"
        aria-hidden="true"
      />
    );
  }

  if (!user) {
    return (
      <Link
        href="/login"
        className="inline-flex h-9 items-center justify-center rounded-md border border-input bg-background px-3 text-xs font-medium hover:bg-accent hover:text-accent-foreground transition-colors"
      >
        <LogIn className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
        Sign in
      </Link>
    );
  }

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await signOut();
      router.push('/login');
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center justify-end gap-2">
      <EmailVerificationBadge />
      <Link
        href="/settings/security"
        className="inline-flex h-8 items-center justify-center rounded-md border border-input bg-background px-2.5 text-xs font-medium hover:bg-accent hover:text-accent-foreground transition-colors"
      >
        <Shield className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
        Security
      </Link>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={handleSignOut}
        disabled={signingOut}
      >
        <LogOut className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
        {signingOut ? 'Signing out...' : 'Sign out'}
      </Button>
    </div>
  );
}
