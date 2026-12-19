import { AuthShell } from '@/features/auth/components/auth-shell';
import { SignInForm } from '@/features/auth/components/sign-in-form';

export default function LoginPage() {
  return (
    <AuthShell>
      <SignInForm />
    </AuthShell>
  );
}
