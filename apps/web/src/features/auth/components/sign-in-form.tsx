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
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AccountCollisionForm } from '@/features/auth/components/account-collision-form';
import { GoogleSignInButton } from '@/features/auth/components/google-sign-in-button';
import { MfaChallengeForm } from '@/features/auth/components/mfa-challenge-form';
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
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle className="text-2xl">Sign in</CardTitle>
        <CardDescription>
          Access your family&apos;s Singapore insurance portfolio.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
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
            />

            <div className="relative flex items-center py-1">
              <div className="flex-grow border-t border-border" />
              <span className="mx-3 shrink-0 text-xs uppercase text-muted-foreground">
                Or continue with email
              </span>
              <div className="flex-grow border-t border-border" />
            </div>

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div className="space-y-2">
                <Label htmlFor="signin-email">Email address</Label>
                <Input
                  id="signin-email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={submitting || googleLoading}
                  aria-invalid={Boolean(fieldErrors.email)}
                />
                {fieldErrors.email && (
                  <p className="text-xs text-destructive" role="alert">
                    {fieldErrors.email}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="signin-password">Password</Label>
                  <Link
                    href="/forgot-password"
                    className="text-xs font-medium text-primary hover:underline py-1"
                  >
                    Forgot password?
                  </Link>
                </div>
                <Input
                  id="signin-password"
                  type="password"
                  autoComplete="current-password"
                  placeholder="Minimum 8 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={submitting || googleLoading}
                  aria-invalid={Boolean(fieldErrors.password)}
                />
                {fieldErrors.password && (
                  <p className="text-xs text-destructive" role="alert">
                    {fieldErrors.password}
                  </p>
                )}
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
          </>
        )}
      </CardContent>

      {!collision && !activeMfaResolver && (
        <CardFooter className="justify-center border-t pt-4">
          <p className="text-sm text-muted-foreground">
            Don&apos;t have an account?{' '}
            <Link
              href="/signup"
              className="font-medium text-primary hover:underline"
            >
              Create account
            </Link>
          </p>
        </CardFooter>
      )}
    </Card>
  );
}
