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
  signUpWithEmail,
} from '@/features/auth/services/auth-service';

const SIGNUP_STEPS = [
  {
    num: '01',
    title: 'Add a Policy',
    copy: 'Upload a PDF or photo, or record your key coverage details manually.',
  },
  {
    num: '02',
    title: 'Ask Like a Person',
    copy: 'Get the verdict first: Covered, Not Covered, or Unclear.',
  },
  {
    num: '03',
    title: 'Check the Clause',
    copy: 'Every answer names the policy, section, and page.',
  },
];

interface FieldErrors {
  nickname?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
}

export function SignUpForm() {
  const router = useRouter();
  const [nickname, setNickname] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [confirmPassword, setConfirmPassword] = React.useState('');
  const [fieldErrors, setFieldErrors] = React.useState<FieldErrors>({});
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

    const parsed = signUpSchema.safeParse({
      nickname,
      email,
      password,
      confirmPassword,
    });
    if (!parsed.success) {
      const nextErrors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0];
        if (field === 'nickname' && !nextErrors.nickname) {
          nextErrors.nickname = issue.message;
        }
        if (field === 'email' && !nextErrors.email) {
          nextErrors.email = issue.message;
        }
        if (field === 'password' && !nextErrors.password) {
          nextErrors.password = issue.message;
        }
        if (field === 'confirmPassword' && !nextErrors.confirmPassword) {
          nextErrors.confirmPassword = issue.message;
        }
      }
      setFieldErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    try {
      await signUpWithEmail(
        parsed.data.email,
        parsed.data.password,
        parsed.data.nickname,
      );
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
    <div className="mx-auto flex w-full max-w-[440px] flex-col gap-4 lg:max-w-[880px] lg:grid lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-stretch lg:gap-6">
      <aside
        aria-label="What your account gives you"
        className="hidden flex-col gap-4 rounded-lg border border-[#11181F] bg-[#11181F] px-7 py-8 text-[#F2F5F7] lg:flex"
      >
        <p className="text-sm font-semibold tracking-wide text-[#5CC2CB]">
          Free to Use
        </p>
        <h2 className="text-[1.75rem] font-semibold leading-[1.15] tracking-tight text-balance text-[#F2F5F7]">
          Know What You&apos;re Covered For.
        </h2>
        <p className="max-w-[40ch] text-base leading-relaxed text-[#A9B4BE]">
          One account for the policies you already hold. Ask in plain English
          and see the clause behind every answer.
        </p>
        <ol className="mt-1.5 flex flex-col border-t border-[#F2F5F7]/20">
          {SIGNUP_STEPS.map((step) => (
            <li
              key={step.num}
              className="grid grid-cols-[26px_minmax(0,1fr)] gap-2.5 border-b border-[#F2F5F7]/15 py-3.5"
            >
              <span
                aria-hidden="true"
                className="pt-0.5 font-mono text-xs text-[#5CC2CB]"
              >
                {step.num}
              </span>
              <div>
                <strong className="block text-base font-semibold leading-snug text-[#F2F5F7]">
                  {step.title}
                </strong>
                <p className="mt-0.5 max-w-[36ch] text-sm leading-relaxed text-[#A9B4BE]">
                  {step.copy}
                </p>
              </div>
            </li>
          ))}
        </ol>
        <p className="mt-auto pt-2.5 text-sm leading-relaxed text-[#A9B4BE]">
          Hospitalisation insurance, CareShield Life, and DPS — in one digest.
        </p>
      </aside>

      <div className="flex w-full flex-col justify-center gap-4">
        <Card className="w-full px-0 py-0 sm:px-0 sm:py-0">
          <div className="flex flex-col gap-5 px-4 py-6 sm:px-6 sm:py-8">
            <CardHeader className="space-y-1 p-0">
              <CardTitle className="text-[1.75rem] leading-[1.2] tracking-tight sm:text-2xl">
                {mfaResolver
                  ? 'Two-Factor Verification'
                  : collision
                    ? 'Link your Google account'
                    : 'Start With One Policy.'}
              </CardTitle>
              <CardDescription className="text-base leading-relaxed">
                {mfaResolver
                  ? 'Enter the 6-digit code from your authenticator app.'
                  : collision
                    ? 'Confirm your existing password to link your accounts.'
                    : 'Create a free account to read your policies in plain English — with the clause behind every answer.'}
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-5 p-0">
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
                    label="Sign up with Google"
                  />

                  <div className="flex items-center gap-2.5 text-sm text-text-muted">
                    <div className="h-px flex-1 bg-border" />
                    <span className="shrink-0">Or sign up with email</span>
                    <div className="h-px flex-1 bg-border" />
                  </div>

                  <form
                    onSubmit={handleSubmit}
                    className="space-y-4"
                    noValidate
                  >
                    <div className="space-y-1.5">
                      <Label htmlFor="signup-nickname">
                        Nickname{' '}
                        <span className="font-normal text-text-muted">
                          (optional)
                        </span>
                      </Label>
                      <Input
                        id="signup-nickname"
                        type="text"
                        autoComplete="nickname"
                        placeholder="e.g. Alex"
                        value={nickname}
                        onChange={(e) => setNickname(e.target.value)}
                        disabled={submitting || googleLoading}
                        aria-invalid={Boolean(fieldErrors.nickname)}
                        aria-describedby={
                          fieldErrors.nickname
                            ? 'signup-nickname-hint signup-nickname-error'
                            : 'signup-nickname-hint'
                        }
                      />
                      <p
                        id="signup-nickname-hint"
                        className="text-sm text-text-muted"
                      >
                        Used to label your own profile. You can add family
                        members later.
                      </p>
                      {fieldErrors.nickname && (
                        <p
                          id="signup-nickname-error"
                          className="text-sm text-not-covered-text"
                          role="alert"
                        >
                          {fieldErrors.nickname}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="signup-email">
                        Email address{' '}
                        <span aria-hidden="true" className="text-text-muted">
                          *
                        </span>
                      </Label>
                      <Input
                        id="signup-email"
                        type="email"
                        autoComplete="email"
                        inputMode="email"
                        placeholder="you@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        disabled={submitting || googleLoading}
                        aria-invalid={Boolean(fieldErrors.email)}
                        aria-describedby={
                          fieldErrors.email ? 'signup-email-error' : undefined
                        }
                      />
                      {fieldErrors.email && (
                        <p
                          id="signup-email-error"
                          className="text-sm text-not-covered-text"
                          role="alert"
                        >
                          {fieldErrors.email}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="signup-password">
                        Password{' '}
                        <span aria-hidden="true" className="text-text-muted">
                          *
                        </span>
                      </Label>
                      <PasswordInput
                        id="signup-password"
                        autoComplete="new-password"
                        placeholder="Minimum 8 characters"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        disabled={submitting || googleLoading}
                        aria-invalid={Boolean(fieldErrors.password)}
                        aria-describedby={
                          fieldErrors.password
                            ? 'signup-password-hint signup-password-error'
                            : 'signup-password-hint'
                        }
                      />
                      <p
                        id="signup-password-hint"
                        className="text-sm text-text-muted"
                      >
                        Use at least 8 characters.
                      </p>
                      {fieldErrors.password && (
                        <p
                          id="signup-password-error"
                          className="text-sm text-not-covered-text"
                          role="alert"
                        >
                          {fieldErrors.password}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="signup-confirm-password">
                        Confirm password{' '}
                        <span aria-hidden="true" className="text-text-muted">
                          *
                        </span>
                      </Label>
                      <PasswordInput
                        id="signup-confirm-password"
                        autoComplete="new-password"
                        placeholder="Re-enter your password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        disabled={submitting || googleLoading}
                        aria-invalid={Boolean(fieldErrors.confirmPassword)}
                        aria-describedby={
                          fieldErrors.confirmPassword
                            ? 'signup-confirm-password-error'
                            : undefined
                        }
                      />
                      {fieldErrors.confirmPassword && (
                        <p
                          id="signup-confirm-password-error"
                          className="text-sm text-not-covered-text"
                          role="alert"
                        >
                          {fieldErrors.confirmPassword}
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

                    <p className="text-sm leading-relaxed text-text-muted">
                      By creating an account, you agree to the{' '}
                      <Link
                        href="/terms"
                        className="font-semibold text-primary underline underline-offset-2"
                      >
                        Terms of Use
                      </Link>{' '}
                      and{' '}
                      <Link
                        href="/privacy"
                        className="font-semibold text-primary underline underline-offset-2"
                      >
                        Privacy Policy
                      </Link>
                      .
                    </p>
                  </form>

                  <p className="text-center text-sm text-text-muted">
                    Already have an account?{' '}
                    <Link
                      href="/login"
                      className="font-semibold text-primary hover:underline"
                    >
                      Sign in
                    </Link>
                  </p>
                </>
              )}
            </CardContent>
          </div>
        </Card>

        <p className="text-center text-sm leading-relaxed text-text-muted">
          Free to use. No plans, no card details, no sales calls.
        </p>
      </div>
    </div>
  );
}
