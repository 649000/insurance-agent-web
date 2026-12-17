'use client';

import * as React from 'react';
import { onIdTokenChanged, type User } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import {
  reloadCurrentUser,
  signOutUser,
} from '@/features/auth/services/auth-service';

export interface AuthContextValue {
  user: User | null;
  emailVerified: boolean;
  loading: boolean;
  refreshUser: () => Promise<User | null>;
  signOut: () => Promise<void>;
}

const AuthContext = React.createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = React.useState<User | null>(null);
  const [emailVerified, setEmailVerified] = React.useState(false);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    const unsubscribe = onIdTokenChanged(auth, (nextUser) => {
      setUser(nextUser);
      setEmailVerified(Boolean(nextUser?.emailVerified));
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const refreshUser = React.useCallback(async () => {
    const refreshed = await reloadCurrentUser(auth.currentUser);
    setUser(refreshed);
    setEmailVerified(Boolean(refreshed?.emailVerified));
    return refreshed;
  }, []);

  React.useEffect(() => {
    if (!user || emailVerified || typeof window === 'undefined') {
      return;
    }

    const handleFocus = () => {
      void refreshUser();
    };

    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [user, emailVerified, refreshUser]);

  const handleSignOut = React.useCallback(async () => {
    await signOutUser();
    setUser(null);
    setEmailVerified(false);
  }, []);

  const value = React.useMemo<AuthContextValue>(
    () => ({
      user,
      emailVerified,
      loading,
      refreshUser,
      signOut: handleSignOut,
    }),
    [user, emailVerified, loading, refreshUser, handleSignOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = React.useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
