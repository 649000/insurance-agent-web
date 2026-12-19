'use client';

import * as React from 'react';
import type {
  Profile,
  ThemePreference,
  UpdatePersonalProfileInput,
} from '@insurance-agent/shared';
import { useAuth } from '@/features/auth/hooks/auth-context';
import {
  getOrCreatePersonalProfile,
  updatePersonalProfile,
  updateThemePreference,
} from '@/features/profile/services/profile-service';
import {
  applyThemeToDocument,
  readStoredThemePreference,
  writeStoredThemePreference,
} from '@/features/profile/services/theme-utils';

export interface ProfileContextValue {
  profile: Profile | null;
  loading: boolean;
  error: string | null;
  themePreference: ThemePreference;
  isDark: boolean;
  refreshProfile: () => Promise<Profile | null>;
  saveProfile: (input: UpdatePersonalProfileInput) => Promise<Profile>;
  setThemePreference: (preference: ThemePreference) => Promise<void>;
}

const ProfileContext = React.createContext<ProfileContextValue | undefined>(
  undefined,
);

export function ProfileProvider({ children }: { children: React.ReactNode }) {
  const { user, loading: authLoading } = useAuth();
  const [profile, setProfile] = React.useState<Profile | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [themePreference, setThemePreferenceState] =
    React.useState<ThemePreference>('SYSTEM');
  const [isDark, setIsDark] = React.useState(false);

  // Hydrate initial theme from localStorage or system preference immediately
  React.useEffect(() => {
    const stored = readStoredThemePreference() ?? 'SYSTEM';
    setThemePreferenceState(stored);
    setIsDark(applyThemeToDocument(stored));
  }, []);

  // Respond to OS colour-scheme changes when preference is SYSTEM
  React.useEffect(() => {
    if (
      themePreference !== 'SYSTEM' ||
      typeof window === 'undefined' ||
      !window.matchMedia
    ) {
      return;
    }

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = () => {
      setIsDark(applyThemeToDocument('SYSTEM'));
    };

    mediaQuery.addEventListener?.('change', handleChange);
    return () => mediaQuery.removeEventListener?.('change', handleChange);
  }, [themePreference]);

  const loadProfile = React.useCallback(async (): Promise<Profile | null> => {
    if (!user) {
      setProfile(null);
      setError(null);
      setLoading(false);
      return null;
    }

    setLoading(true);
    setError(null);

    try {
      const token = await user.getIdToken();
      const loaded = await getOrCreatePersonalProfile(
        {
          uid: user.uid,
          displayName: user.displayName,
          email: user.email,
          photoURL: user.photoURL,
          initialThemePreference: readStoredThemePreference() ?? 'SYSTEM',
        },
        token,
      );

      setProfile(loaded);
      const savedTheme = loaded.themePreference ?? 'SYSTEM';
      setThemePreferenceState(savedTheme);
      writeStoredThemePreference(savedTheme);
      setIsDark(applyThemeToDocument(savedTheme));
      return loaded;
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Unable to load your profile right now.';
      setError(message);
      return null;
    } finally {
      setLoading(false);
    }
  }, [user]);

  React.useEffect(() => {
    if (authLoading) return;
    void loadProfile();
  }, [authLoading, loadProfile]);

  const saveProfile = React.useCallback(
    async (input: UpdatePersonalProfileInput): Promise<Profile> => {
      if (!user) {
        throw new Error('You must be signed in to update your profile.');
      }

      const token = await user.getIdToken();
      const updated = await updatePersonalProfile(user.uid, input, token);
      setProfile(updated);
      setError(null);

      const nextTheme = updated.themePreference ?? 'SYSTEM';
      setThemePreferenceState(nextTheme);
      writeStoredThemePreference(nextTheme);
      setIsDark(applyThemeToDocument(nextTheme));

      return updated;
    },
    [user],
  );

  const setThemePreference = React.useCallback(
    async (preference: ThemePreference): Promise<void> => {
      // Optimistically apply theme immediately
      setThemePreferenceState(preference);
      writeStoredThemePreference(preference);
      setIsDark(applyThemeToDocument(preference));

      if (!user) {
        return;
      }

      try {
        const token = await user.getIdToken();
        const updated = await updateThemePreference(user.uid, preference, token);
        setProfile(updated);
        setError(null);
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : 'Unable to save theme preference to your account.';
        setError(message);
      }
    },
    [user],
  );

  const value = React.useMemo<ProfileContextValue>(
    () => ({
      profile,
      loading,
      error,
      themePreference,
      isDark,
      refreshProfile: loadProfile,
      saveProfile,
      setThemePreference,
    }),
    [
      profile,
      loading,
      error,
      themePreference,
      isDark,
      loadProfile,
      saveProfile,
      setThemePreference,
    ],
  );

  return (
    <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>
  );
}

export function useOptionalProfile(): ProfileContextValue | undefined {
  return React.useContext(ProfileContext);
}

export function useProfile(): ProfileContextValue {
  const context = React.useContext(ProfileContext);
  if (!context) {
    throw new Error('useProfile must be used within a ProfileProvider');
  }
  return context;
}
