import { describe, it, expect, vi, beforeEach } from 'vitest';
import { FirebaseError } from 'firebase/app';
import type { MultiFactorInfo, MultiFactorResolver, TotpSecret, User } from 'firebase/auth';

const mockFirebaseAuth = vi.hoisted(() => ({
  createUserWithEmailAndPassword: vi.fn(),
  signInWithEmailAndPassword: vi.fn(),
  signInWithPopup: vi.fn(),
  linkWithCredential: vi.fn(),
  linkWithPopup: vi.fn(),
  unlink: vi.fn(),
  reauthenticateWithCredential: vi.fn(),
  reauthenticateWithPopup: vi.fn(),
  updatePassword: vi.fn(),
  verifyBeforeUpdateEmail: vi.fn(),
  sendEmailVerification: vi.fn(),
  sendPasswordResetEmail: vi.fn(),
  signOut: vi.fn(),
  getMultiFactorResolver: vi.fn(),
  multiFactor: vi.fn(),
  EmailAuthProvider: Object.assign(vi.fn(), {
    PROVIDER_ID: 'password',
    credential: vi.fn((email: string, password: string) => ({
      providerId: 'password',
      email,
      password,
    })),
  }),
  GoogleAuthProvider: Object.assign(
    vi.fn(() => ({ setCustomParameters: vi.fn() })),
    {
      PROVIDER_ID: 'google.com',
      credentialFromError: vi.fn(),
    },
  ),
  TotpMultiFactorGenerator: {
    FACTOR_ID: 'totp',
    generateSecret: vi.fn(),
    assertionForEnrollment: vi.fn(),
    assertionForSignIn: vi.fn(),
  },
}));

vi.mock('firebase/auth', () => mockFirebaseAuth);
vi.mock('@/lib/firebase', () => ({ auth: { currentUser: null } }));

import {
  AuthServiceError,
  canUnlinkGoogle,
  completeTotpEnrollment,
  disableTotpMfa,
  getAccountSecurityState,
  linkGoogleAccount,
  reauthenticateWithGoogle,
  reauthenticateWithPassword,
  requestEmailChange,
  resolveTotpSignIn,
  setInitialPassword,
  signInWithEmail,
  signInWithGooglePopup,
  startTotpEnrollment,
  unlinkGoogleAccount,
  updateUserPassword,
} from '@/features/auth/services/auth-service';

function makeUser(overrides: Partial<User> = {}): User {
  return {
    uid: 'user-1',
    email: 'alice@example.com',
    emailVerified: true,
    providerData: [{ providerId: 'password' }],
    ...overrides,
  } as unknown as User;
}

describe('account-security auth-service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockFirebaseAuth.multiFactor.mockReturnValue({
      enrolledFactors: [],
      getSession: vi.fn(),
      enroll: vi.fn(),
      unenroll: vi.fn(),
    });
  });

  it('derives provider flags and lockout guard correctly', () => {
    const googleOnly = makeUser({
      providerData: [{ providerId: 'google.com' }] as User['providerData'],
    });
    expect(canUnlinkGoogle(googleOnly)).toBe(false);
    expect(getAccountSecurityState(googleOnly)).toMatchObject({
      hasPasswordProvider: false,
      hasGoogleProvider: true,
      canUnlinkGoogle: false,
      totpEnrolled: false,
    });

    const both = makeUser({
      providerData: [
        { providerId: 'password' },
        { providerId: 'google.com' },
      ] as User['providerData'],
    });
    expect(canUnlinkGoogle(both)).toBe(true);
  });

  it('prevents unlinking Google when no password provider is linked', async () => {
    const googleOnly = makeUser({
      providerData: [{ providerId: 'google.com' }] as User['providerData'],
    });

    await expect(unlinkGoogleAccount(googleOnly)).rejects.toThrowError(
      new AuthServiceError(
        'Please set a password before unlinking Google so you do not lock yourself out.',
        'auth/lockout-prevented',
      ),
    );
    expect(mockFirebaseAuth.unlink).not.toHaveBeenCalled();
  });

  it('unlinks Google when password provider is present', async () => {
    const both = makeUser({
      providerData: [
        { providerId: 'password' },
        { providerId: 'google.com' },
      ] as User['providerData'],
    });
    mockFirebaseAuth.unlink.mockResolvedValue(both);

    await unlinkGoogleAccount(both);
    expect(mockFirebaseAuth.unlink).toHaveBeenCalledWith(both, 'google.com');
  });

  it('re-authenticates with password and maps wrong-password error', async () => {
    const user = makeUser();
    mockFirebaseAuth.reauthenticateWithCredential.mockResolvedValueOnce(
      undefined,
    );
    await reauthenticateWithPassword('correct-pass', user);
    expect(mockFirebaseAuth.reauthenticateWithCredential).toHaveBeenCalled();

    mockFirebaseAuth.reauthenticateWithCredential.mockRejectedValueOnce(
      new FirebaseError('auth/wrong-password', 'Wrong password'),
    );
    await expect(
      reauthenticateWithPassword('bad-pass', user),
    ).rejects.toThrowError(
      new AuthServiceError(
        'Incorrect current password. Please try again.',
        'auth/wrong-password',
      ),
    );
  });

  it('re-authenticates with Google and returns cancelled when popup is closed', async () => {
    const user = makeUser();
    mockFirebaseAuth.reauthenticateWithPopup.mockRejectedValueOnce(
      new FirebaseError('auth/popup-closed-by-user', 'Closed'),
    );
    expect(await reauthenticateWithGoogle(user)).toBe('cancelled');

    mockFirebaseAuth.reauthenticateWithPopup.mockResolvedValueOnce({ user });
    expect(await reauthenticateWithGoogle(user)).toBe('success');
  });

  it('updates password and sets initial password for Google-only users', async () => {
    const user = makeUser();
    mockFirebaseAuth.updatePassword.mockResolvedValue(undefined);
    await updateUserPassword('new-password-123', user);
    expect(mockFirebaseAuth.updatePassword).toHaveBeenCalledWith(
      user,
      'new-password-123',
    );

    mockFirebaseAuth.linkWithCredential.mockResolvedValue({ user });
    await setInitialPassword('first-password-123', user);
    expect(mockFirebaseAuth.linkWithCredential).toHaveBeenCalled();
  });

  it('sends verification email to new address and rejects identical email', async () => {
    const user = makeUser({ email: 'alice@example.com' });
    await expect(
      requestEmailChange('alice@example.com', user),
    ).rejects.toThrowError(
      'Please enter an email address different from your current one.',
    );

    mockFirebaseAuth.verifyBeforeUpdateEmail.mockResolvedValue(undefined);
    await requestEmailChange('alice.new@example.com', user);
    expect(mockFirebaseAuth.verifyBeforeUpdateEmail).toHaveBeenCalledWith(
      user,
      'alice.new@example.com',
    );
  });

  it('links Google account and handles popup cancellation', async () => {
    const user = makeUser();
    mockFirebaseAuth.linkWithPopup.mockResolvedValueOnce({ user });
    expect(await linkGoogleAccount(user)).toBe('success');

    mockFirebaseAuth.linkWithPopup.mockRejectedValueOnce(
      new FirebaseError('auth/popup-closed-by-user', 'Closed'),
    );
    expect(await linkGoogleAccount(user)).toBe('cancelled');
  });

  it('requires verified email before starting TOTP enrollment', async () => {
    const unverified = makeUser({ emailVerified: false });
    await expect(startTotpEnrollment(unverified)).rejects.toThrowError(
      new AuthServiceError(
        'Please verify your email address before enabling two-factor authentication.',
        'auth/unverified-email',
      ),
    );
  });

  it('starts, completes, and disables TOTP 2FA', async () => {
    const user = makeUser({ emailVerified: true });
    const fakeSecret = {
      secretKey: 'JBSWY3DPEHPK3PXP',
      generateQrCodeUrl: vi.fn(
        () => 'otpauth://totp/KiteCover%20SG:alice@example.com?secret=JBSWY3DPEHPK3PXP',
      ),
    } as unknown as TotpSecret;

    const mfaMock = {
      enrolledFactors: [],
      getSession: vi.fn().mockResolvedValue({ session: 's1' }),
      enroll: vi.fn().mockResolvedValue(undefined),
      unenroll: vi.fn().mockResolvedValue(undefined),
    };
    mockFirebaseAuth.multiFactor.mockReturnValue(mfaMock);
    mockFirebaseAuth.TotpMultiFactorGenerator.generateSecret.mockResolvedValue(
      fakeSecret,
    );
    mockFirebaseAuth.TotpMultiFactorGenerator.assertionForEnrollment.mockReturnValue(
      { assertion: 'enroll-1' },
    );

    const setup = await startTotpEnrollment(user);
    expect(setup.secretKey).toBe('JBSWY3DPEHPK3PXP');
    expect(setup.qrCodeUri).toContain('otpauth://totp/');

    await completeTotpEnrollment(fakeSecret, '123456', 'Authenticator app', user);
    expect(mfaMock.enroll).toHaveBeenCalledWith(
      { assertion: 'enroll-1' },
      'Authenticator app',
    );

    const factor = { uid: 'totp-uid', factorId: 'totp' } as MultiFactorInfo;
    await disableTotpMfa(factor, user);
    expect(mfaMock.unenroll).toHaveBeenCalledWith(factor);
  });

  it('returns mfa-required on sign-in and resolves TOTP challenge', async () => {
    const fakeResolver = {
      hints: [{ uid: 'factor-1', factorId: 'totp' }],
      resolveSignIn: vi.fn().mockResolvedValue({ user: { uid: 'user-1' } }),
    } as unknown as MultiFactorResolver;

    mockFirebaseAuth.signInWithEmailAndPassword.mockRejectedValueOnce(
      new FirebaseError('auth/multi-factor-auth-required', 'MFA required'),
    );
    mockFirebaseAuth.getMultiFactorResolver.mockReturnValue(fakeResolver);

    const emailResult = await signInWithEmail('alice@example.com', 'password123');
    expect(emailResult).toEqual({
      status: 'mfa-required',
      resolver: fakeResolver,
    });

    mockFirebaseAuth.signInWithPopup.mockRejectedValueOnce(
      new FirebaseError('auth/multi-factor-auth-required', 'MFA required'),
    );
    const googleResult = await signInWithGooglePopup();
    expect(googleResult).toEqual({
      status: 'mfa-required',
      resolver: fakeResolver,
    });

    mockFirebaseAuth.TotpMultiFactorGenerator.assertionForSignIn.mockReturnValue(
      { assertion: 'signin-1' },
    );
    const resolvedUser = await resolveTotpSignIn(fakeResolver, '654321');
    expect(resolvedUser).toEqual({ uid: 'user-1' });
  });
});
