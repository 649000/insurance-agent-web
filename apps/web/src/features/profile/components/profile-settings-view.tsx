'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  CheckCircle2,
  Monitor,
  Moon,
  Settings,
  Sun,
} from 'lucide-react';
import {
  formatSgDate,
  PROFILE_GENDERS,
  UpdatePersonalProfileSchema,
  type ProfileGender,
  type ThemePreference,
  type UnitSystem,
} from '@insurance-agent/shared';
import { SettingsNavTabs } from '@/components/settings-nav-tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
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
import { UserAvatar } from '@/components/ui/user-avatar';
import { useAuth } from '@/features/auth/hooks/auth-context';
import { useProfile } from '@/features/profile/hooks/profile-context';
import { cn } from '@/lib/utils';

const GENDER_LABELS: Record<ProfileGender, string> = {
  MALE: 'Male',
  FEMALE: 'Female',
  OTHER: 'Other',
};

const UNIT_OPTIONS: Array<{
  value: UnitSystem;
  label: string;
  description: string;
}> = [
  {
    value: 'METRIC',
    label: 'Metric',
    description: 'Centimetres and kilograms (cm / kg)',
  },
  {
    value: 'IMPERIAL',
    label: 'Imperial',
    description: 'Feet, inches, and pounds (ft / lb)',
  },
];

const THEME_OPTIONS: Array<{
  value: ThemePreference;
  label: string;
  description: string;
  icon: typeof Sun;
}> = [
  {
    value: 'LIGHT',
    label: 'Light',
    description: 'Warm, crisp daylight theme',
    icon: Sun,
  },
  {
    value: 'DARK',
    label: 'Dark',
    description: 'Lower glare for night reading',
    icon: Moon,
  },
  {
    value: 'SYSTEM',
    label: 'System',
    description: 'Match your device setting',
    icon: Monitor,
  },
];

export function ProfileSettingsView() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const {
    profile,
    loading: profileLoading,
    error: profileError,
    themePreference,
    saveProfile,
    setThemePreference,
  } = useProfile();

  const [fullName, setFullName] = React.useState('');
  const [preferredName, setPreferredName] = React.useState('');
  const [dateOfBirth, setDateOfBirth] = React.useState('');
  const [gender, setGender] = React.useState<ProfileGender | ''>('');
  const [unitSystem, setUnitSystem] = React.useState<UnitSystem>('METRIC');
  const [selectedTheme, setSelectedTheme] =
    React.useState<ThemePreference>('SYSTEM');

  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string>>(
    {},
  );
  const [saving, setSaving] = React.useState(false);
  const [saveError, setSaveError] = React.useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!authLoading && !user) {
      router.replace('/login');
    }
  }, [authLoading, user, router]);

  // Synchronise form fields when profile finishes loading or updating
  React.useEffect(() => {
    if (profile) {
      setFullName(profile.fullName);
      setPreferredName(profile.preferredName ?? '');
      setDateOfBirth(profile.dateOfBirth ?? '');
      setGender(profile.gender ?? '');
      setUnitSystem(profile.unitSystem ?? 'METRIC');
      setSelectedTheme(profile.themePreference ?? 'SYSTEM');
    } else if (user) {
      setFullName(user.displayName ?? user.email?.split('@')[0] ?? '');
      setSelectedTheme(themePreference);
    }
  }, [profile, user, themePreference]);

  const handleThemeSelect = async (nextTheme: ThemePreference) => {
    setSelectedTheme(nextTheme);
    setSaveSuccess(null);
    setSaveError(null);
    await setThemePreference(nextTheme);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFieldErrors({});
    setSaveError(null);
    setSaveSuccess(null);

    const candidate = {
      fullName: fullName.trim(),
      preferredName: preferredName.trim() || null,
      dateOfBirth: dateOfBirth.trim() || null,
      gender: gender || null,
      unitSystem,
      themePreference: selectedTheme,
    };

    const result = UpdatePersonalProfileSchema.safeParse(candidate);
    if (!result.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of result.error.issues) {
        const key = String(issue.path[0] ?? 'form');
        if (!nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setFieldErrors(nextErrors);
      return;
    }

    setSaving(true);
    try {
      await saveProfile(result.data);
      setSaveSuccess('Your profile and preferences have been saved.');
    } catch (err) {
      setSaveError(
        err instanceof Error
          ? err.message
          : 'Unable to save your profile right now.',
      );
    } finally {
      setSaving(false);
    }
  };

  if (authLoading || !user) {
    return (
      <div className="mx-auto max-w-2xl space-y-4">
        <div className="h-8 w-56 animate-pulse rounded-md bg-muted" />
        <div className="h-44 animate-pulse rounded-xl bg-muted" />
        <div className="h-44 animate-pulse rounded-xl bg-muted" />
      </div>
    );
  }

  const displayName =
    preferredName.trim() ||
    fullName.trim() ||
    user.displayName?.trim() ||
    user.email ||
    '';
  const avatarUrl = profile?.avatarUrl ?? user.photoURL ?? null;
  const formattedDob = dateOfBirth ? formatSgDate(dateOfBirth) : '';

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="space-y-2">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to portfolio
        </Link>
        <div className="flex items-center gap-2">
          <Settings className="h-6 w-6 text-primary" aria-hidden="true" />
          <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        </div>
        <p className="text-sm text-muted-foreground">
          Manage your account profile, preferences, and how you sign in. To
          manage spouse or children profiles, go to{' '}
          <Link
            href="/family"
            className="font-medium text-primary underline underline-offset-4 hover:text-primary-hover"
          >
            Family
          </Link>
          .
        </p>
      </div>

      <SettingsNavTabs />

      {profileError && (
        <Alert variant="destructive">
          <AlertDescription>
            Could not sync your profile from the database: {profileError}
          </AlertDescription>
        </Alert>
      )}

      {saveError && (
        <Alert variant="destructive">
          <AlertDescription>{saveError}</AlertDescription>
        </Alert>
      )}

      {saveSuccess && (
        <Alert className="border-covered-edge bg-covered-bg text-covered-text">
          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          <AlertDescription>{saveSuccess}</AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader className="flex flex-row items-center gap-4 space-y-0">
          <UserAvatar
            name={displayName}
            avatarUrl={avatarUrl}
            size="lg"
            alt={`${displayName || 'Your'} profile avatar`}
          />
          <div className="min-w-0 flex-1 space-y-1">
            <CardTitle className="truncate text-lg">
              {displayName || 'Account Holder'}
            </CardTitle>
            <CardDescription className="truncate">
              {user.email || 'Signed-in account'}
            </CardDescription>
            <p className="text-xs text-muted-foreground">
              {avatarUrl
                ? 'Using your linked account photo. Falls back to initials if unavailable.'
                : 'Circular initials are created automatically when no photo is set.'}
            </p>
          </div>
        </CardHeader>
      </Card>

      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Personal Information</CardTitle>
            <CardDescription>
              Used to personalise your portfolio. We never collect or store
              NRIC/FIN numbers.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="full-name">Full Name</Label>
                <Input
                  id="full-name"
                  name="fullName"
                  type="text"
                  autoComplete="name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. John Doe"
                  aria-invalid={Boolean(fieldErrors.fullName)}
                  disabled={profileLoading || saving}
                  className="min-h-11"
                />
                {fieldErrors.fullName && (
                  <p role="alert" className="text-xs text-not-covered-text">
                    {fieldErrors.fullName}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="preferred-name">
                  Display Name{' '}
                  <span className="font-normal text-muted-foreground">
                    (optional)
                  </span>
                </Label>
                <Input
                  id="preferred-name"
                  name="preferredName"
                  type="text"
                  autoComplete="nickname"
                  value={preferredName}
                  onChange={(e) => setPreferredName(e.target.value)}
                  placeholder="e.g. Johnny"
                  aria-invalid={Boolean(fieldErrors.preferredName)}
                  disabled={profileLoading || saving}
                  className="min-h-11"
                />
                {fieldErrors.preferredName && (
                  <p role="alert" className="text-xs text-not-covered-text">
                    {fieldErrors.preferredName}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="date-of-birth">
                  Date of Birth{' '}
                  <span className="font-normal text-muted-foreground">
                    (optional)
                  </span>
                </Label>
                <Input
                  id="date-of-birth"
                  name="dateOfBirth"
                  type="date"
                  value={dateOfBirth}
                  onChange={(e) => setDateOfBirth(e.target.value)}
                  aria-invalid={Boolean(fieldErrors.dateOfBirth)}
                  disabled={profileLoading || saving}
                  className="min-h-11"
                />
                {fieldErrors.dateOfBirth ? (
                  <p role="alert" className="text-xs text-not-covered-text">
                    {fieldErrors.dateOfBirth}
                  </p>
                ) : formattedDob ? (
                  <p className="text-xs text-muted-foreground">
                    Displayed as {formattedDob}
                  </p>
                ) : null}
              </div>

              <div className="space-y-2">
                <Label htmlFor="gender">
                  Gender{' '}
                  <span className="font-normal text-muted-foreground">
                    (optional)
                  </span>
                </Label>
                <select
                  id="gender"
                  name="gender"
                  value={gender}
                  onChange={(e) =>
                    setGender(e.target.value as ProfileGender | '')
                  }
                  disabled={profileLoading || saving}
                  className="flex min-h-11 w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground ring-offset-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <option value="">Prefer not to say</option>
                  {PROFILE_GENDERS.map((option) => (
                    <option key={option} value={option}>
                      {GENDER_LABELS[option]}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Units &amp; Appearance</CardTitle>
            <CardDescription>
              Saved to your account so your preferences follow you across
              devices.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <fieldset className="space-y-2.5">
              <legend className="text-sm font-semibold text-foreground">
                Measurement Units
              </legend>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {UNIT_OPTIONS.map((option) => {
                  const isSelected = unitSystem === option.value;
                  return (
                    <label
                      key={option.value}
                      className={cn(
                        'flex min-h-11 cursor-pointer items-start gap-3 rounded-lg border p-3 transition-colors',
                        isSelected
                          ? 'border-primary bg-primary-subtle'
                          : 'border-border bg-surface-raised hover:border-border-strong',
                      )}
                    >
                      <input
                        type="radio"
                        name="unitSystem"
                        value={option.value}
                        checked={isSelected}
                        onChange={() => setUnitSystem(option.value)}
                        disabled={profileLoading || saving}
                        className="mt-1 h-4 w-4 accent-primary"
                      />
                      <span className="flex flex-col">
                        <span className="text-sm font-semibold text-text">
                          {option.label}
                        </span>
                        <span className="text-xs text-text-muted">
                          {option.description}
                        </span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <fieldset className="space-y-2.5">
              <legend className="text-sm font-semibold text-foreground">
                Theme Preference
              </legend>
              <div
                role="radiogroup"
                aria-label="Theme preference"
                className="grid grid-cols-1 gap-3 sm:grid-cols-3"
              >
                {THEME_OPTIONS.map((option) => {
                  const Icon = option.icon;
                  const isSelected = selectedTheme === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => void handleThemeSelect(option.value)}
                      disabled={saving}
                      className={cn(
                        'flex min-h-11 cursor-pointer flex-col items-start gap-1 rounded-lg border p-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
                        isSelected
                          ? 'border-primary bg-primary-subtle'
                          : 'border-border bg-surface-raised hover:border-border-strong',
                      )}
                    >
                      <span className="flex items-center gap-2 text-sm font-semibold text-text">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                        {option.label}
                      </span>
                      <span className="text-xs text-text-muted">
                        {option.description}
                      </span>
                    </button>
                  );
                })}
              </div>
            </fieldset>
          </CardContent>
        </Card>

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button
            type="submit"
            disabled={profileLoading || saving}
            className="min-h-11 w-full sm:w-auto"
          >
            {saving ? 'Saving changes...' : 'Save Preferences'}
          </Button>
        </div>
      </form>
    </div>
  );
}
