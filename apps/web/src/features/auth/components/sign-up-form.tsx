'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { signUpSchema } from '@insurance-agent/shared';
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
  signUpWithEmail,
} from '@/features/auth/services/auth-service';

export function SignUpForm() {
  const router = useRouter();
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [fieldErrors, setFieldErrors] = React.useState<{
    email?: string;
    password?: string;
  }>({});
  const [formError, setFormError] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);

  const navigateHome = React.useCallback(() => {
    router.push('/dashboard');
  }, [router]);

  const {
    googleLoading,
    googleError,
    collision,
    mfaResolver,
    startGoogleSignIn,
    clearCollision,
    clearMfaResolver,
  } = useGoogleAuthFlow(navigateHome);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);
    setFieldErrors({});

    const parsed = signUpSchema.safeParse({ email, password });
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
      await signUpWithEmail(parsed.data.email, parsed.data.password);
      navigateHome();
    } catch (error) {
      setFormError(
        error instanceof AuthServiceError
          ? error.message
          : 'Unable to create your account. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const activeError = formError ?? googleError;

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle className="text-2xl">Create account</CardTitle>
        <CardDescription>
          Start tracking your family&apos;s insurance coverage in Singapore.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        {mfaResolver ? (
          <MfaChallengeForm
            resolver={mfaResolver}
            onSuccess={navigateHome}
            onCancel={clearMfaResolver}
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
                Or register with email
              </span>
              <div className="flex-grow border-t border-border" />
            </div>

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div className="space-y-2">
                <Label htmlFor="signup-email">Email address</Label>
                <Input
                  id="signup-email"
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
                <Label htmlFor="signup-password">Password</Label>
                <Input
                  id="signup-password"
                  type="password"
                  autoComplete="new-password"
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
                {submitting ? 'Creating account...' : 'Create account'}
              </Button>
            </form>
          </>
        )}
      </CardContent>

      {!collision && (
        <CardFooter className="justify-center border-t pt-4">
          <p className="text-sm text-muted-foreground">
            Already have an account?{' '}
            <Link
              href="/login"
              className="font-medium text-primary hover:underline"
            >
              Sign in
            </Link>
          </p>
        </CardFooter>
      )}
    </Card>
  );
}
