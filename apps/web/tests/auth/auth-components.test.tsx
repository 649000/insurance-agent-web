import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { User } from 'firebase/auth';

const mockPush = vi.fn();
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush }),
}));

const mockAuthService = vi.hoisted(() => ({
  signUpWithEmail: vi.fn(),
  signInWithEmail: vi.fn(),
  signInWithGooglePopup: vi.fn(),
  linkGoogleWithPassword: vi.fn(),
  resendVerificationEmail: vi.fn(),
  reloadCurrentUser: vi.fn(),
  requestPasswordReset: vi.fn(),
  signOutUser: vi.fn(),
  PASSWORD_RESET_CONFIRMATION_MESSAGE:
    'If an account exists for that email address, we have sent a password reset link.',
  AuthServiceError: class AuthServiceError extends Error {
    code?: string;
    constructor(message: string, code?: string) {
      super(message);
      this.name = 'AuthServiceError';
      this.code = code;
    }
  },
}));

vi.mock('@/features/auth/services/auth-service', () => mockAuthService);

let mockAuthState: {
  user: User | null;
  emailVerified: boolean;
  loading: boolean;
  refreshUser: () => Promise<User | null>;
  signOut: () => Promise<void>;
};

vi.mock('@/features/auth/hooks/auth-context', () => ({
  useAuth: () => mockAuthState,
}));

import { SignInForm } from '@/features/auth/components/sign-in-form';
import { SignUpForm } from '@/features/auth/components/sign-up-form';
import { ForgotPasswordForm } from '@/features/auth/components/forgot-password-form';
import { AuthHeaderControls } from '@/features/auth/components/auth-header-controls';

describe('Auth UI Components', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockAuthState = {
      user: null,
      emailVerified: false,
      loading: false,
      refreshUser: vi.fn(),
      signOut: vi.fn(),
    };
  });

  it('validates minimum 8-character password on SignUpForm', () => {
    render(<SignUpForm />);

    fireEvent.change(screen.getByLabelText('Email address'), {
      target: { value: 'alice@example.com' },
    });
    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: '1234567' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Create account' }));

    expect(
      screen.getByText('Password must be at least 8 characters'),
    ).toBeInTheDocument();
    expect(mockAuthService.signUpWithEmail).not.toHaveBeenCalled();
  });

  it('handles Google account collision by prompting for existing password and linking', async () => {
    const pendingCred = { providerId: 'google.com' };
    mockAuthService.signInWithGooglePopup.mockResolvedValue({
      status: 'collision',
      email: 'alice@example.com',
      pendingCredential: pendingCred,
    });
    mockAuthService.linkGoogleWithPassword.mockResolvedValue({ uid: 'user-1' });

    render(<SignInForm />);
    fireEvent.click(screen.getByRole('button', { name: 'Sign in with Google' }));

    expect(
      await screen.findByText('Existing account detected'),
    ).toBeInTheDocument();
    expect(screen.getByText('alice@example.com')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Existing password'), {
      target: { value: 'my-secret-pass' },
    });
    fireEvent.click(
      screen.getByRole('button', { name: 'Verify & link Google account' }),
    );

    await waitFor(() => {
      expect(mockAuthService.linkGoogleWithPassword).toHaveBeenCalledWith(
        'alice@example.com',
        'my-secret-pass',
        pendingCred,
      );
      expect(mockPush).toHaveBeenCalledWith('/dashboard');
    });
  });

  it('displays anti-enumeration confirmation on ForgotPasswordForm', async () => {
    mockAuthService.requestPasswordReset.mockResolvedValue({
      message: mockAuthService.PASSWORD_RESET_CONFIRMATION_MESSAGE,
    });

    render(<ForgotPasswordForm />);
    fireEvent.change(screen.getByLabelText('Email address'), {
      target: { value: 'unknown@example.com' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Send reset link' }));

    expect(
      await screen.findByText(
        mockAuthService.PASSWORD_RESET_CONFIRMATION_MESSAGE,
      ),
    ).toBeInTheDocument();
  });

  it('shows Not verified badge, refreshes to Verified, and signs out', async () => {
    const refreshMock = vi.fn().mockResolvedValue({
      uid: 'u1',
      emailVerified: true,
    });
    const signOutMock = vi.fn().mockResolvedValue(undefined);

    mockAuthState = {
      user: { uid: 'u1', emailVerified: false } as User,
      emailVerified: false,
      loading: false,
      refreshUser: refreshMock,
      signOut: signOutMock,
    };

    const { rerender } = render(<AuthHeaderControls />);
    expect(screen.getByText('Not verified')).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: 'Refresh verification status' }),
    );
    expect(refreshMock).toHaveBeenCalledTimes(1);

    mockAuthState = {
      ...mockAuthState,
      user: { uid: 'u1', emailVerified: true } as User,
      emailVerified: true,
    };
    rerender(<AuthHeaderControls />);
    expect(screen.getByText('Verified')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Sign out' }));
    await waitFor(() => {
      expect(signOutMock).toHaveBeenCalledTimes(1);
      expect(mockPush).toHaveBeenCalledWith('/login');
    });
  });
});
