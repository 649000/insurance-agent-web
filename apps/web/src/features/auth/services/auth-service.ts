import { FirebaseError } from 'firebase/app';
import {
  EmailAuthProvider,
  GoogleAuthProvider,
  TotpMultiFactorGenerator,
  createUserWithEmailAndPassword,
  deleteUser,
  getMultiFactorResolver,
  linkWithCredential,
  linkWithPopup,
  multiFactor,
  reauthenticateWithCredential,
  reauthenticateWithPopup,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  unlink,
  updatePassword,
  updateProfile,
  verifyBeforeUpdateEmail,
  type AuthCredential,
  type MultiFactorError,
  type MultiFactorInfo,
  type MultiFactorResolver,
  type TotpSecret,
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

export type EmailSignInResult =
  | { status: 'success'; user: User }
  | { status: 'mfa-required'; resolver: MultiFactorResolver };

export type GoogleSignInResult =
  | { status: 'success'; user: User }
  | { status: 'cancelled' }
  | {
      status: 'collision';
      email: string;
      pendingCredential: AuthCredential;
    }
  | { status: 'mfa-required'; resolver: MultiFactorResolver };

export interface AccountSecurityState {
  email: string;
  emailVerified: boolean;
  hasPasswordProvider: boolean;
  hasGoogleProvider: boolean;
  canUnlinkGoogle: boolean;
  totpEnrolled: boolean;
  totpFactor: MultiFactorInfo | null;
}

export interface TotpSetupSession {
  secret: TotpSecret;
  secretKey: string;
  qrCodeUri: string;
}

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
    case 'auth/requires-recent-login':
      return new AuthServiceError(
        'For your security, please re-authenticate before continuing.',
        code,
      );
    case 'auth/credential-already-in-use':
      return new AuthServiceError(
        'This Google account is already linked to another user.',
        code,
      );
    case 'auth/provider-already-linked':
      return new AuthServiceError(
        'This sign-in method is already connected to your account.',
        code,
      );
    case 'auth/unverified-email':
      return new AuthServiceError(
        'Please verify your email address before enabling two-factor authentication.',
        code,
      );
    case 'auth/invalid-verification-code':
      return new AuthServiceError(
        'Invalid 6-digit authenticator code. Please check your app and try again.',
        code,
      );
    case 'auth/totp-challenge-timeout':
    case 'auth/code-expired':
      return new AuthServiceError(
        'Verification code expired. Please enter the current code from your authenticator app.',
        code,
      );
    default:
      return new AuthServiceError(fallbackMessage, code);
  }
}

/**
 * Registers a new user with email & password, optionally saves a nickname as
 * their display name, and sends a verification email.
 */
export async function signUpWithEmail(
  email: string,
  password: string,
  nickname?: string,
): Promise<User> {
  try {
    const credential = await createUserWithEmailAndPassword(
      auth,
      email,
      password,
    );
    const trimmedNickname = nickname?.trim();
    if (trimmedNickname) {
      await updateProfile(credential.user, { displayName: trimmedNickname });
    }
    await sendEmailVerification(credential.user);
    return credential.user;
  } catch (error) {
    throw mapAuthError(error, 'Unable to create your account. Please try again.');
  }
}

/**
 * Signs in an existing user with email & password, or returns an MFA resolver
 * when 2FA is enabled on the account.
 */
export async function signInWithEmail(
  email: string,
  password: string,
): Promise<EmailSignInResult> {
  try {
    const credential = await signInWithEmailAndPassword(auth, email, password);
    return { status: 'success', user: credential.user };
  } catch (error) {
    if (getFirebaseErrorCode(error) === 'auth/multi-factor-auth-required') {
      const resolver = getMultiFactorResolver(auth, error as MultiFactorError);
      return { status: 'mfa-required', resolver };
    }
    throw mapAuthError(error, 'Unable to sign in. Please try again.');
  }
}

/**
 * Signs in with Google popup and detects email/password account collisions or MFA challenges.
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

    if (code === 'auth/multi-factor-auth-required') {
      const resolver = getMultiFactorResolver(auth, error as MultiFactorError);
      return { status: 'mfa-required', resolver };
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

function requireSignedInUser(targetUser: User | null): User {
  if (!targetUser) {
    throw new AuthServiceError('You must be signed in to manage account security.');
  }
  return targetUser;
}

/**
 * Derives linked providers and TOTP 2FA enrollment state from the current Firebase user.
 */
export function getAccountSecurityState(
  targetUser: User | null = auth.currentUser,
): AccountSecurityState {
  if (!targetUser) {
    return {
      email: '',
      emailVerified: false,
      hasPasswordProvider: false,
      hasGoogleProvider: false,
      canUnlinkGoogle: false,
      totpEnrolled: false,
      totpFactor: null,
    };
  }

  const providerIds = targetUser.providerData.map((item) => item.providerId);
  const hasPasswordProvider = providerIds.includes(
    EmailAuthProvider.PROVIDER_ID,
  );
  const hasGoogleProvider = providerIds.includes(GoogleAuthProvider.PROVIDER_ID);

  let totpFactor: MultiFactorInfo | null = null;
  try {
    const enrolledFactors = multiFactor(targetUser).enrolledFactors ?? [];
    totpFactor =
      enrolledFactors.find(
        (factor) => factor.factorId === TotpMultiFactorGenerator.FACTOR_ID,
      ) ?? null;
  } catch {
    totpFactor = null;
  }

  return {
    email: targetUser.email ?? '',
    emailVerified: Boolean(targetUser.emailVerified),
    hasPasswordProvider,
    hasGoogleProvider,
    canUnlinkGoogle: hasGoogleProvider && hasPasswordProvider,
    totpEnrolled: Boolean(totpFactor),
    totpFactor,
  };
}

/**
 * Returns true only when unlinking Google will not leave the account without a sign-in method.
 */
export function canUnlinkGoogle(
  targetUser: User | null = auth.currentUser,
): boolean {
  return getAccountSecurityState(targetUser).canUnlinkGoogle;
}

/**
 * Re-authenticates the signed-in user with their current password.
 */
export async function reauthenticateWithPassword(
  password: string,
  targetUser: User | null = auth.currentUser,
): Promise<void> {
  const user = requireSignedInUser(targetUser);
  if (!user.email) {
    throw new AuthServiceError(
      'Your account does not have an email address for password verification.',
    );
  }

  try {
    const credential = EmailAuthProvider.credential(user.email, password);
    await reauthenticateWithCredential(user, credential);
  } catch (error) {
    const code = getFirebaseErrorCode(error);
    if (code === 'auth/wrong-password' || code === 'auth/invalid-credential') {
      throw new AuthServiceError(
        'Incorrect current password. Please try again.',
        code,
      );
    }
    throw mapAuthError(
      error,
      'Unable to verify your password. Please try again.',
    );
  }
}

/**
 * Re-authenticates the signed-in user via a Google OAuth popup.
 */
export async function reauthenticateWithGoogle(
  targetUser: User | null = auth.currentUser,
): Promise<'success' | 'cancelled'> {
  const user = requireSignedInUser(targetUser);
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });

  try {
    await reauthenticateWithPopup(user, provider);
    return 'success';
  } catch (error) {
    const code = getFirebaseErrorCode(error);
    if (
      code === 'auth/popup-closed-by-user' ||
      code === 'auth/cancelled-popup-request'
    ) {
      return 'cancelled';
    }
    throw mapAuthError(
      error,
      'Unable to re-authenticate with Google. Please try again.',
    );
  }
}

/**
 * Updates the password for a user who already has an email/password provider.
 */
export async function updateUserPassword(
  newPassword: string,
  targetUser: User | null = auth.currentUser,
): Promise<void> {
  const user = requireSignedInUser(targetUser);

  try {
    await updatePassword(user, newPassword);
  } catch (error) {
    throw mapAuthError(
      error,
      'Unable to update your password. Please try again.',
    );
  }
}

/**
 * Links a first-time email/password credential to a Google-only account.
 */
export async function setInitialPassword(
  newPassword: string,
  targetUser: User | null = auth.currentUser,
): Promise<void> {
  const user = requireSignedInUser(targetUser);
  if (!user.email) {
    throw new AuthServiceError(
      'Your account does not have an email address for password login.',
    );
  }

  try {
    const credential = EmailAuthProvider.credential(user.email, newPassword);
    await linkWithCredential(user, credential);
  } catch (error) {
    throw mapAuthError(error, 'Unable to set your password. Please try again.');
  }
}

/**
 * Sends a verification link to the new email address before updating the account email.
 */
export async function requestEmailChange(
  newEmail: string,
  targetUser: User | null = auth.currentUser,
): Promise<void> {
  const user = requireSignedInUser(targetUser);
  if (user.email && user.email.toLowerCase() === newEmail.trim().toLowerCase()) {
    throw new AuthServiceError(
      'Please enter an email address different from your current one.',
    );
  }

  try {
    await verifyBeforeUpdateEmail(user, newEmail.trim());
  } catch (error) {
    throw mapAuthError(
      error,
      'Unable to send email change confirmation. Please try again.',
    );
  }
}

/**
 * Links a Google account to the currently signed-in user.
 */
export async function linkGoogleAccount(
  targetUser: User | null = auth.currentUser,
): Promise<'success' | 'cancelled'> {
  const user = requireSignedInUser(targetUser);
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });

  try {
    await linkWithPopup(user, provider);
    return 'success';
  } catch (error) {
    const code = getFirebaseErrorCode(error);
    if (
      code === 'auth/popup-closed-by-user' ||
      code === 'auth/cancelled-popup-request'
    ) {
      return 'cancelled';
    }
    throw mapAuthError(
      error,
      'Unable to link your Google account. Please try again.',
    );
  }
}

/**
 * Unlinks Google from the signed-in user, enforcing a lockout safety guard.
 */
export async function unlinkGoogleAccount(
  targetUser: User | null = auth.currentUser,
): Promise<void> {
  const user = requireSignedInUser(targetUser);
  if (!canUnlinkGoogle(user)) {
    throw new AuthServiceError(
      'Please set a password before unlinking Google so you do not lock yourself out.',
      'auth/lockout-prevented',
    );
  }

  try {
    await unlink(user, GoogleAuthProvider.PROVIDER_ID);
  } catch (error) {
    throw mapAuthError(
      error,
      'Unable to unlink your Google account. Please try again.',
    );
  }
}

/**
 * Generates a TOTP secret and otpauth:// URI for authenticator app setup.
 */
export async function startTotpEnrollment(
  targetUser: User | null = auth.currentUser,
): Promise<TotpSetupSession> {
  const user = requireSignedInUser(targetUser);
  if (!user.emailVerified) {
    throw new AuthServiceError(
      'Please verify your email address before enabling two-factor authentication.',
      'auth/unverified-email',
    );
  }

  try {
    const session = await multiFactor(user).getSession();
    const secret = await TotpMultiFactorGenerator.generateSecret(session);
    const qrCodeUri = secret.generateQrCodeUrl(
      user.email ?? 'account@kitecover.sg',
      'KiteCover SG',
    );
    return {
      secret,
      secretKey: secret.secretKey,
      qrCodeUri,
    };
  } catch (error) {
    throw mapAuthError(
      error,
      'Unable to start two-factor authentication setup. Please try again.',
    );
  }
}

/**
 * Verifies the 6-digit TOTP code and enables 2FA on the user's account.
 */
export async function completeTotpEnrollment(
  secret: TotpSecret,
  code: string,
  displayName = 'Authenticator app',
  targetUser: User | null = auth.currentUser,
): Promise<void> {
  const user = requireSignedInUser(targetUser);

  try {
    const assertion = TotpMultiFactorGenerator.assertionForEnrollment(
      secret,
      code.trim(),
    );
    await multiFactor(user).enroll(assertion, displayName);
  } catch (error) {
    throw mapAuthError(
      error,
      'Unable to verify your 6-digit code. Please check your authenticator app and try again.',
    );
  }
}

/**
 * Disables TOTP 2FA by unenrolling the active TOTP factor.
 */
export async function disableTotpMfa(
  factor: MultiFactorInfo,
  targetUser: User | null = auth.currentUser,
): Promise<void> {
  const user = requireSignedInUser(targetUser);

  try {
    await multiFactor(user).unenroll(factor);
  } catch (error) {
    throw mapAuthError(
      error,
      'Unable to turn off two-factor authentication. Please try again.',
    );
  }
}

/**
 * Resolves a sign-in MFA challenge using a 6-digit TOTP authenticator code.
 */
export async function resolveTotpSignIn(
  resolver: MultiFactorResolver,
  code: string,
): Promise<User> {
  const totpHint =
    resolver.hints.find(
      (hint) => hint.factorId === TotpMultiFactorGenerator.FACTOR_ID,
    ) ?? resolver.hints[0];

  if (!totpHint) {
    throw new AuthServiceError(
      'No supported authenticator factor was found for this account.',
    );
  }

  try {
    const assertion = TotpMultiFactorGenerator.assertionForSignIn(
      totpHint.uid,
      code.trim(),
    );
    const credential = await resolver.resolveSignIn(assertion);
    return credential.user;
  } catch (error) {
    throw mapAuthError(
      error,
      'Invalid 6-digit authenticator code. Please try again.',
    );
  }
}

/**
 * Permanently deletes the currently signed-in Firebase Auth account.
 * Requires recent authentication; throws AuthServiceError with
 * `auth/requires-recent-login` if the session is stale.
 */
export async function deleteCurrentAccount(user: User): Promise<void> {
  try {
    await deleteUser(user);
  } catch (error) {
    throw mapAuthError(
      error,
      'Unable to delete your account right now. Please try again.',
    );
  }
}
