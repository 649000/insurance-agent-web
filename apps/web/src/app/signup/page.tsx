import { AuthShell } from '@/features/auth/components/auth-shell';
import { SignUpForm } from '@/features/auth/components/sign-up-form';

export default function SignUpPage() {
  return (
    <AuthShell wide>
      <SignUpForm />
    </AuthShell>
  );
}
