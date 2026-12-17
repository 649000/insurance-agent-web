import { describe, it, expect, vi, beforeEach } from 'vitest';
import { FirebaseError } from 'firebase/app';

const mockFirebaseAuth = vi.hoisted(() => ({
  createUserWithEmailAndPassword: vi.fn(),
  signInWithEmailAndPassword: vi.fn(),
  signInWithPopup: vi.fn(),
  linkWithCredential: vi.fn(),
  sendEmailVerification: vi.fn(),
  sendPasswordResetEmail: vi.fn(),
  signOut: vi.fn(),
  GoogleAuthProvider: Object.assign(
    vi.fn(() => ({ setCustomParameters: vi.fn() })),
    { credentialFromError: vi.fn() },
  ),
}));

vi.mock('firebase/auth', () => mockFirebaseAuth);
vi.mock('@/lib/firebase', () => ({ auth: { currentUser: null } }));

import {
  AuthServiceError,
  PASSWORD_RESET_CONFIRMATION_MESSAGE,
  linkGoogleWithPassword,
  requestPasswordReset,
  signInWithEmail,
  signInWithGooglePopup,
  signOutUser,
  signUpWithEmail,
} from '@/features/auth/services/auth-service';

describe('auth-service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('signs up with email/password and triggers verification email', async () => {
    const fakeUser = { uid: 'user-1', email: 'alice@example.com' };
    mockFirebaseAuth.createUserWithEmailAndPassword.mockResolvedValue({
      user: fakeUser,
    });
    mockFirebaseAuth.sendEmailVerification.mockResolvedValue(undefined);

    const user = await signUpWithEmail('alice@example.com', 'password123');
    expect(user).toEqual(fakeUser);
    expect(mockFirebaseAuth.sendEmailVerification).toHaveBeenCalledWith(
      fakeUser,
    );
  });

  it('returns generic error on invalid sign-in credentials', async () => {
    mockFirebaseAuth.signInWithEmailAndPassword.mockRejectedValue(
      new FirebaseError('auth/invalid-credential', 'Invalid credential'),
    );

    await expect(
      signInWithEmail('alice@example.com', 'wrongpass'),
    ).rejects.toThrowError(
      new AuthServiceError(
        'Invalid email address or password.',
        'auth/invalid-credential',
      ),
    );
  });

  it('returns cancelled when user closes Google popup', async () => {
    mockFirebaseAuth.signInWithPopup.mockRejectedValue(
      new FirebaseError('auth/popup-closed-by-user', 'Closed'),
    );

    const result = await signInWithGooglePopup();
    expect(result).toEqual({ status: 'cancelled' });
  });

  it('detects account collision on Google sign-in and extracts pending credential', async () => {
    const pendingCred = { providerId: 'google.com' };
    const collisionError = Object.assign(
      new FirebaseError(
        'auth/account-exists-with-different-credential',
        'Collision',
      ),
      { customData: { email: 'alice@example.com' } },
    );

    mockFirebaseAuth.signInWithPopup.mockRejectedValue(collisionError);
    mockFirebaseAuth.GoogleAuthProvider.credentialFromError.mockReturnValue(
      pendingCred,
    );

    const result = await signInWithGooglePopup();
    expect(result).toEqual({
      status: 'collision',
      email: 'alice@example.com',
      pendingCredential: pendingCred,
    });
  });

  it('links Google credential after verifying existing password', async () => {
    const existingUser = { uid: 'user-1', email: 'alice@example.com' };
    const pendingCred = { providerId: 'google.com' } as never;

    mockFirebaseAuth.signInWithEmailAndPassword.mockResolvedValue({
      user: existingUser,
    });
    mockFirebaseAuth.linkWithCredential.mockResolvedValue({
      user: existingUser,
    });

    const user = await linkGoogleWithPassword(
      'alice@example.com',
      'password123',
      pendingCred,
    );
    expect(user).toEqual(existingUser);
    expect(mockFirebaseAuth.linkWithCredential).toHaveBeenCalledWith(
      existingUser,
      pendingCred,
    );
  });

  it('returns identical confirmation message for password reset even when email is not found', async () => {
    mockFirebaseAuth.sendPasswordResetEmail.mockResolvedValueOnce(undefined);
    const ok = await requestPasswordReset('alice@example.com');
    expect(ok.message).toBe(PASSWORD_RESET_CONFIRMATION_MESSAGE);

    mockFirebaseAuth.sendPasswordResetEmail.mockRejectedValueOnce(
      new FirebaseError('auth/user-not-found', 'User not found'),
    );
    const missing = await requestPasswordReset('nobody@example.com');
    expect(missing.message).toBe(PASSWORD_RESET_CONFIRMATION_MESSAGE);
  });

  it('calls signOut on signOutUser', async () => {
    mockFirebaseAuth.signOut.mockResolvedValue(undefined);
    await signOutUser();
    expect(mockFirebaseAuth.signOut).toHaveBeenCalledTimes(1);
  });
});
