import { FirebaseError } from 'firebase/app';
import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  linkWithCredential,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type AuthCredential,
  type User,
} from 'firebase/auth';
import { auth } from '@/lib/firebase';

export const PASSWORD_RESET_CONFIRMATION_MESSAGE =
  'If an account exists for that email address, we have sent a password reset link.';

export class AuthServiceError extends Error {
  public readonly code?: string;

  constructor(message: string, code?: string) {
    super(message);
    this.name = 'AuthServiceError';
    this.code = code;
  }
}

export type GoogleSignInResult =
  | { status: 'success'; user: User }
  | { status: 'cancelled' }
  | {
      status: 'collision';
      email: string;
      pendingCredential: AuthCredential;
    };

function getFirebaseErrorCode(error: unknown): string | undefined {
  if (error instanceof FirebaseError) {
    return error.code;
  }
  if (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    typeof (error as { code: unknown }).code === 'string'
  ) {
    return (error as { code: string }).code;
  }
  return undefined;
}

function mapAuthError(error: unknown, fallbackMessage: string): AuthServiceError {
  const code = getFirebaseErrorCode(error);

  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
    case 'auth/invalid-email':
      return new AuthServiceError('Invalid email address or password.', code);
    case 'auth/email-already-in-use':
      return new AuthServiceError(
        'An account with this email address already exists. Please sign in instead.',
        code,
      );
    case 'auth/weak-password':
      return new AuthServiceError(
        'Password must be at least 8 characters.',
        code,
      );
    case 'auth/too-many-requests':
      return new AuthServiceError(
        'Too many attempts. Please wait a moment and try again.',
        code,
      );
    case 'auth/network-request-failed':
      return new AuthServiceError(
        'Network error. Please check your connection and try again.',
        code,
      );
    case 'auth/popup-blocked':
      return new AuthServiceError(
        'Sign-in popup was blocked by your browser. Please allow popups and try again.',
        code,
      );
    default:
      return new AuthServiceError(fallbackMessage, code);
  }
}

/**
 * Registers a new user with email & password and sends a verification email.
 */
export async function signUpWithEmail(
  email: string,
  password: string,
): Promise<User> {
  try {
    const credential = await createUserWithEmailAndPassword(
      auth,
      email,
      password,
    );
    await sendEmailVerification(credential.user);
    return credential.user;
  } catch (error) {
    throw mapAuthError(error, 'Unable to create your account. Please try again.');
  }
}

/**
 * Signs in an existing user with email & password.
 */
export async function signInWithEmail(
  email: string,
  password: string,
): Promise<User> {
  try {
    const credential = await signInWithEmailAndPassword(auth, email, password);
    return credential.user;
  } catch (error) {
    throw mapAuthError(error, 'Unable to sign in. Please try again.');
  }
}

/**
 * Signs in with Google popup and detects email/password account collisions.
 */
export async function signInWithGooglePopup(): Promise<GoogleSignInResult> {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });

  try {
    const credential = await signInWithPopup(auth, provider);
    return { status: 'success', user: credential.user };
  } catch (error) {
    const code = getFirebaseErrorCode(error);

    if (
      code === 'auth/popup-closed-by-user' ||
      code === 'auth/cancelled-popup-request'
    ) {
      return { status: 'cancelled' };
    }

    if (code === 'auth/account-exists-with-different-credential') {
      const pendingCredential = GoogleAuthProvider.credentialFromError(
        error as FirebaseError,
      );
      const customData =
        typeof error === 'object' && error !== null && 'customData' in error
          ? (error as { customData?: { email?: unknown } }).customData
          : undefined;
      const email =
        typeof customData?.email === 'string' ? customData.email : '';

      if (pendingCredential && email) {
        return {
          status: 'collision',
          email,
          pendingCredential,
        };
      }
    }

    throw mapAuthError(
      error,
      'Unable to sign in with Google. Please try again.',
    );
  }
}

/**
 * Resolves an account collision by signing in with the existing password and
 * linking the pending Google OAuth credential to the same Firebase account.
 */
export async function linkGoogleWithPassword(
  email: string,
  password: string,
  pendingCredential: AuthCredential,
): Promise<User> {
  try {
    const userCredential = await signInWithEmailAndPassword(
      auth,
      email,
      password,
    );
    const linked = await linkWithCredential(
      userCredential.user,
      pendingCredential,
    );
    return linked.user;
  } catch (error) {
    const code = getFirebaseErrorCode(error);
    if (code === 'auth/wrong-password' || code === 'auth/invalid-credential') {
      throw new AuthServiceError(
        'Incorrect password. Please enter your existing password to link your Google account.',
        code,
      );
    }
    throw mapAuthError(
      error,
      'Unable to link your Google account. Please try again.',
    );
  }
}

/**
 * Sends a verification email to the signed-in user.
 */
export async function resendVerificationEmail(
  targetUser: User | null = auth.currentUser,
): Promise<void> {
  if (!targetUser) {
    throw new AuthServiceError('You must be signed in to verify your email.');
  }

  try {
    await sendEmailVerification(targetUser);
  } catch (error) {
    throw mapAuthError(
      error,
      'Unable to send verification email. Please try again.',
    );
  }
}

/**
 * Reloads the signed-in user profile from Firebase to refresh emailVerified.
 */
export async function reloadCurrentUser(
  targetUser: User | null = auth.currentUser,
): Promise<User | null> {
  if (!targetUser) {
    return null;
  }

  await targetUser.reload();
  await targetUser.getIdToken(true);
  return auth.currentUser ?? targetUser;
}

/**
 * Sends a password reset email without leaking whether the email exists.
 */
export async function requestPasswordReset(
  email: string,
): Promise<{ message: string }> {
  try {
    await sendPasswordResetEmail(auth, email);
    return { message: PASSWORD_RESET_CONFIRMATION_MESSAGE };
  } catch (error) {
    const code = getFirebaseErrorCode(error);
    if (code === 'auth/user-not-found' || code === 'auth/invalid-email') {
      return { message: PASSWORD_RESET_CONFIRMATION_MESSAGE };
    }
    throw mapAuthError(
      error,
      'Unable to process your password reset request. Please try again.',
    );
  }
}

/**
 * Signs out the current user immediately.
 */
export async function signOutUser(): Promise<void> {
  await signOut(auth);
}
