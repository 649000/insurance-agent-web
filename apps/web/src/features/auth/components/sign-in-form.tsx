'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { MultiFactorResolver } from 'firebase/auth';
import { signInSchema } from '@insurance-agent/shared';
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
import { AccountCollisionForm } from '@/features/auth/components/account-collision-form';
import { GoogleSignInButton } from '@/features/auth/components/google-sign-in-button';
import { MfaChallengeForm } from '@/features/auth/components/mfa-challenge-form';
import { PasswordInput } from '@/features/auth/components/password-input';
import { useGoogleAuthFlow } from '@/features/auth/hooks/use-google-auth-flow';
import {
  AuthServiceError,
  signInWithEmail,
} from '@/features/auth/services/auth-service';

export function SignInForm() {
  const router = useRouter();
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [fieldErrors, setFieldErrors] = React.useState<{
    email?: string;
    password?: string;
  }>({});
  const [formError, setFormError] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);
  const [emailMfaResolver, setEmailMfaResolver] =
    React.useState<MultiFactorResolver | null>(null);

  const navigateHome = React.useCallback(() => {
    router.push('/dashboard');
  }, [router]);

  const {
    googleLoading,
    googleError,
    collision,
    mfaResolver: googleMfaResolver,
    startGoogleSignIn,
    clearCollision,
    clearMfaResolver,
  } = useGoogleAuthFlow(navigateHome);

  const activeMfaResolver = emailMfaResolver ?? googleMfaResolver;

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);
    setFieldErrors({});

    const parsed = signInSchema.safeParse({ email, password });
    if (!parsed.success) {
      const nextErrors: { email?: string; password?: string } = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0];
        if (field === 'email' && !nextErrors.email) {
          nextErrors.email = issue.message;
        }
        if (field === 'password' && !nextErrors.password) {
          nextErrors.password = issue.message;
        }
      }
      setFieldErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    try {
      const result = await signInWithEmail(
        parsed.data.email,
        parsed.data.password,
      );
      if (result?.status === 'mfa-required') {
        setEmailMfaResolver(result.resolver);
        return;
      }
      navigateHome();
    } catch (error) {
      setFormError(
        error instanceof AuthServiceError
          ? error.message
          : 'Unable to sign in. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const activeError = formError ?? googleError;

  return (
    <div className="flex w-full max-w-[420px] flex-col items-center gap-4">
      <Card className="w-full px-0 py-0 sm:px-0 sm:py-0">
        <div className="flex flex-col gap-5 px-4 py-6 sm:px-6 sm:py-8">
          <CardHeader className="space-y-1 p-0">
            <CardTitle className="text-[1.75rem] leading-[1.2] tracking-tight sm:text-2xl">
              {activeMfaResolver
                ? 'Two-Factor Verification'
                : collision
                  ? 'Link your Google account'
                  : 'Sign In'}
            </CardTitle>
            <CardDescription className="text-base leading-relaxed">
              {activeMfaResolver
                ? 'Enter the 6-digit code from your authenticator app.'
                : collision
                  ? 'Confirm your existing password to link your accounts.'
                  : "Know what you're covered for."}
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-5 p-0">
            {activeMfaResolver ? (
              <MfaChallengeForm
                resolver={activeMfaResolver}
                onSuccess={navigateHome}
                onCancel={() => {
                  setEmailMfaResolver(null);
                  clearMfaResolver();
                }}
              />
            ) : collision ? (
              <AccountCollisionForm
                email={collision.email}
                pendingCredential={collision.pendingCredential}
                onSuccess={navigateHome}
                onCancel={clearCollision}
              />
            ) : (
              <>
                <GoogleSignInButton
                  onClick={startGoogleSignIn}
                  loading={googleLoading}
                  disabled={submitting}
                  label="Continue with Google"
                />

                <div className="flex items-center gap-2.5 text-sm text-text-muted">
                  <div className="h-px flex-1 bg-border" />
                  <span className="shrink-0">Or sign in with email</span>
                  <div className="h-px flex-1 bg-border" />
                </div>

                <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                  <div className="space-y-1.5">
                    <Label htmlFor="signin-email">Email address</Label>
                    <Input
                      id="signin-email"
                      type="email"
                      autoComplete="email"
                      inputMode="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      disabled={submitting || googleLoading}
                      aria-invalid={Boolean(fieldErrors.email)}
                      aria-describedby={
                        fieldErrors.email ? 'signin-email-error' : undefined
                      }
                    />
                    {fieldErrors.email && (
                      <p
                        id="signin-email-error"
                        className="text-sm text-not-covered-text"
                        role="alert"
                      >
                        {fieldErrors.email}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="signin-password">Password</Label>
                    <PasswordInput
                      id="signin-password"
                      autoComplete="current-password"
                      placeholder="Minimum 8 characters"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      disabled={submitting || googleLoading}
                      aria-invalid={Boolean(fieldErrors.password)}
                      aria-describedby={
                        fieldErrors.password
                          ? 'signin-password-error'
                          : undefined
                      }
                    />
                    {fieldErrors.password && (
                      <p
                        id="signin-password-error"
                        className="text-sm text-not-covered-text"
                        role="alert"
                      >
                        {fieldErrors.password}
                      </p>
                    )}
                  </div>

                  <div className="-mt-1 flex justify-end">
                    <Link
                      href="/forgot-password"
                      className="inline-flex min-h-9 items-center text-sm font-semibold text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary rounded-sm"
                    >
                      Forgot password?
                    </Link>
                  </div>

                  {activeError && (
                    <Alert variant="destructive">
                      <AlertDescription>{activeError}</AlertDescription>
                    </Alert>
                  )}

                  <Button
                    type="submit"
                    size="lg"
                    className="w-full"
                    disabled={submitting || googleLoading}
                  >
                    {submitting ? 'Signing in...' : 'Sign in'}
                  </Button>
                </form>

                <p className="text-center text-sm text-text-muted">
                  New here?{' '}
                  <Link
                    href="/signup"
                    className="font-semibold text-primary hover:underline"
                  >
                    Create an account
                  </Link>
                </p>
              </>
            )}
          </CardContent>
        </div>
      </Card>

      <p className="max-w-[46ch] text-center text-sm leading-relaxed text-text-muted">
        Your policies are private to your account. We never collect NRIC/FIN
        numbers or sell your data. Two-factor authentication is available in
        Settings.
      </p>
    </div>
  );
}
