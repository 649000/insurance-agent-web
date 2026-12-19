import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { MultiFactorInfo, User } from 'firebase/auth';

const mockPush = vi.fn();
const mockReplace = vi.fn();
vi.mock('next/navigation', () => ({
  usePathname: () => '/settings/security',
  useRouter: () => ({ push: mockPush, replace: mockReplace }),
}));

vi.mock('qrcode', () => ({
  default: {
    toDataURL: vi.fn().mockResolvedValue('data:image/png;base64,fakeqr'),
  },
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
  getAccountSecurityState: vi.fn(),
  reauthenticateWithPassword: vi.fn(),
  reauthenticateWithGoogle: vi.fn(),
  updateUserPassword: vi.fn(),
  setInitialPassword: vi.fn(),
  requestEmailChange: vi.fn(),
  linkGoogleAccount: vi.fn(),
  unlinkGoogleAccount: vi.fn(),
  startTotpEnrollment: vi.fn(),
  completeTotpEnrollment: vi.fn(),
  disableTotpMfa: vi.fn(),
  resolveTotpSignIn: vi.fn(),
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

import { AccountSecurityView } from '@/features/auth/components/account-security-view';
import { AuthHeaderControls } from '@/features/auth/components/auth-header-controls';
import { SignInForm } from '@/features/auth/components/sign-in-form';

describe('Account Security UI Components', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockAuthState = {
      user: { uid: 'user-1', email: 'alice@example.com' } as User,
      emailVerified: true,
      loading: false,
      refreshUser: vi.fn().mockResolvedValue(null),
      signOut: vi.fn(),
    };
    mockAuthService.getAccountSecurityState.mockReturnValue({
      email: 'alice@example.com',
      emailVerified: true,
      hasPasswordProvider: true,
      hasGoogleProvider: false,
      canUnlinkGoogle: false,
      totpEnrolled: false,
      totpFactor: null,
    });
  });

  it('redirects unauthenticated visitors from AccountSecurityView to /login', () => {
    mockAuthState.user = null;
    render(<AccountSecurityView />);
    expect(mockReplace).toHaveBeenCalledWith('/login');
  });

  it('renders Security link in header when user is signed in', () => {
    render(<AuthHeaderControls />);
    const link = screen.getByRole('link', { name: 'Security' });
    expect(link).toHaveAttribute('href', '/settings/security');
  });

  it('blocks unlinking Google when no password is set and shows Set a password', () => {
    mockAuthService.getAccountSecurityState.mockReturnValue({
      email: 'alice@example.com',
      emailVerified: true,
      hasPasswordProvider: false,
      hasGoogleProvider: true,
      canUnlinkGoogle: false,
      totpEnrolled: false,
      totpFactor: null,
    });

    render(<AccountSecurityView />);

    expect(
      screen.getByRole('heading', { name: 'Set a password' }),
    ).toBeInTheDocument();
    const unlinkButton = screen.getByRole('button', { name: 'Unlink Google' });
    expect(unlinkButton).toBeDisabled();
    expect(screen.getByText(/Safety lock:/i)).toBeInTheDocument();
  });

  it('requires re-authentication before updating password', async () => {
    mockAuthService.reauthenticateWithPassword.mockResolvedValue(undefined);
    mockAuthService.updateUserPassword.mockResolvedValue(undefined);

    render(<AccountSecurityView />);

    fireEvent.change(screen.getByLabelText('New password'), {
      target: { value: 'newpassword123' },
    });
    fireEvent.change(screen.getByLabelText('Confirm new password'), {
      target: { value: 'newpassword123' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Update password' }));

    expect(
      await screen.findByRole('dialog'),
    ).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Current password'), {
      target: { value: 'oldpassword123' },
    });
    fireEvent.click(
      screen.getByRole('button', { name: 'Confirm with password' }),
    );

    await waitFor(() => {
      expect(mockAuthService.reauthenticateWithPassword).toHaveBeenCalledWith(
        'oldpassword123',
      );
      expect(mockAuthService.updateUserPassword).toHaveBeenCalledWith(
        'newpassword123',
      );
    });
  });

  it('sends email change confirmation after re-authentication', async () => {
    mockAuthService.reauthenticateWithPassword.mockResolvedValue(undefined);
    mockAuthService.requestEmailChange.mockResolvedValue(undefined);

    render(<AccountSecurityView />);

    fireEvent.change(screen.getByLabelText('New email address'), {
      target: { value: 'alice.new@example.com' },
    });
    fireEvent.click(
      screen.getByRole('button', { name: 'Send confirmation email' }),
    );

    await screen.findByRole('dialog');
    fireEvent.change(screen.getByLabelText('Current password'), {
      target: { value: 'currentpass123' },
    });
    fireEvent.click(
      screen.getByRole('button', { name: 'Confirm with password' }),
    );

    await waitFor(() => {
      expect(mockAuthService.requestEmailChange).toHaveBeenCalledWith(
        'alice.new@example.com',
      );
      expect(
        screen.getByText(/Confirmation sent to alice\.new@example\.com/i),
      ).toBeInTheDocument();
    });
  });

  it('enrolls TOTP 2FA with QR code, manual secret, and 6-digit verification', async () => {
    mockAuthService.reauthenticateWithPassword.mockResolvedValue(undefined);
    mockAuthService.startTotpEnrollment.mockResolvedValue({
      secret: { secretKey: 'JBSWY3DPEHPK3PXP' },
      secretKey: 'JBSWY3DPEHPK3PXP',
      qrCodeUri: 'otpauth://totp/KiteCover%20SG:alice@example.com',
    });
    mockAuthService.completeTotpEnrollment.mockResolvedValue(undefined);

    render(<AccountSecurityView />);

    fireEvent.click(screen.getByRole('button', { name: 'Enable 2FA' }));
    await screen.findByRole('dialog');

    fireEvent.change(screen.getByLabelText('Current password'), {
      target: { value: 'currentpass123' },
    });
    fireEvent.click(
      screen.getByRole('button', { name: 'Confirm with password' }),
    );

    expect(await screen.findByText('JBSWY3DPEHPK3PXP')).toBeInTheDocument();
    expect(
      await screen.findByAltText('Authenticator app QR code'),
    ).toBeInTheDocument();

    fireEvent.change(
      screen.getByLabelText('2. Enter the 6-digit verification code'),
      { target: { value: '123456' } },
    );
    fireEvent.click(
      screen.getByRole('button', { name: 'Verify & enable 2FA' }),
    );

    await waitFor(() => {
      expect(mockAuthService.completeTotpEnrollment).toHaveBeenCalledWith(
        { secretKey: 'JBSWY3DPEHPK3PXP' },
        '123456',
      );
    });
  });

  it('turns off 2FA after re-authentication confirmation', async () => {
    const fakeFactor = { uid: 'totp-1', factorId: 'totp' } as MultiFactorInfo;
    mockAuthService.getAccountSecurityState.mockReturnValue({
      email: 'alice@example.com',
      emailVerified: true,
      hasPasswordProvider: true,
      hasGoogleProvider: false,
      canUnlinkGoogle: false,
      totpEnrolled: true,
      totpFactor: fakeFactor,
    });
    mockAuthService.reauthenticateWithPassword.mockResolvedValue(undefined);
    mockAuthService.disableTotpMfa.mockResolvedValue(undefined);

    render(<AccountSecurityView />);

    fireEvent.click(screen.getByRole('button', { name: 'Turn off 2FA' }));
    await screen.findByRole('dialog');

    fireEvent.change(screen.getByLabelText('Current password'), {
      target: { value: 'currentpass123' },
    });
    fireEvent.click(
      screen.getByRole('button', { name: 'Confirm with password' }),
    );

    await waitFor(() => {
      expect(mockAuthService.disableTotpMfa).toHaveBeenCalledWith(fakeFactor);
    });
  });

  it('prompts for 6-digit TOTP code on sign-in when 2FA is enabled', async () => {
    const fakeResolver = { hints: [{ uid: 'totp-1', factorId: 'totp' }] };
    mockAuthService.signInWithEmail.mockResolvedValue({
      status: 'mfa-required',
      resolver: fakeResolver,
    });
    mockAuthService.resolveTotpSignIn.mockResolvedValue({ uid: 'user-1' });

    render(<SignInForm />);

    fireEvent.change(screen.getByLabelText('Email address'), {
      target: { value: 'alice@example.com' },
    });
    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: 'password123' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(
      await screen.findByText('Two-Factor Authentication Required'),
    ).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('6-digit authenticator code'), {
      target: { value: '654321' },
    });
    fireEvent.click(
      screen.getByRole('button', { name: 'Verify & sign in' }),
    );

    await waitFor(() => {
      expect(mockAuthService.resolveTotpSignIn).toHaveBeenCalledWith(
        fakeResolver,
        '654321',
      );
      expect(mockPush).toHaveBeenCalledWith('/dashboard');
    });
  });
});
