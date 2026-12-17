'use client';

import * as React from 'react';
import type { AuthCredential } from 'firebase/auth';
import {
  AuthServiceError,
  signInWithGooglePopup,
} from '@/features/auth/services/auth-service';

export interface PendingCollision {
  email: string;
  pendingCredential: AuthCredential;
}

export function useGoogleAuthFlow(onAuthenticated: () => void) {
  const [googleLoading, setGoogleLoading] = React.useState(false);
  const [googleError, setGoogleError] = React.useState<string | null>(null);
  const [collision, setCollision] = React.useState<PendingCollision | null>(
    null,
  );

  const startGoogleSignIn = React.useCallback(async () => {
    setGoogleLoading(true);
    setGoogleError(null);
    try {
      const result = await signInWithGooglePopup();
      if (result.status === 'success') {
        onAuthenticated();
      } else if (result.status === 'collision') {
        setCollision({
          email: result.email,
          pendingCredential: result.pendingCredential,
        });
      }
    } catch (error) {
      setGoogleError(
        error instanceof AuthServiceError
          ? error.message
          : 'Unable to sign in with Google. Please try again.',
      );
    } finally {
      setGoogleLoading(false);
    }
  }, [onAuthenticated]);

  const clearCollision = React.useCallback(() => {
    setCollision(null);
    setGoogleError(null);
  }, []);

  return {
    googleLoading,
    googleError,
    collision,
    startGoogleSignIn,
    clearCollision,
  };
}
