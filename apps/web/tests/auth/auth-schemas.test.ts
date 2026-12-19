import { describe, it, expect } from 'vitest';
import {
  signUpSchema,
  signInSchema,
  passwordResetSchema,
  accountLinkSchema,
} from '@insurance-agent/shared';

describe('Auth Zod Schemas', () => {
  it('accepts valid email, 8+ character password, and matching confirmPassword for sign-up', () => {
    const validSignIn = { email: 'alice@example.com', password: 'password123' };
    const validSignUp = {
      ...validSignIn,
      confirmPassword: 'password123',
    };
    expect(signUpSchema.safeParse(validSignUp).success).toBe(true);
    expect(signInSchema.safeParse(validSignIn).success).toBe(true);
  });

  it('accepts optional nickname and normalises blank nickname to undefined', () => {
    const withNickname = signUpSchema.safeParse({
      nickname: '  Alex  ',
      email: 'alice@example.com',
      password: 'password123',
      confirmPassword: 'password123',
    });
    expect(withNickname.success).toBe(true);
    if (withNickname.success) {
      expect(withNickname.data.nickname).toBe('Alex');
    }

    const withBlankNickname = signUpSchema.safeParse({
      nickname: '   ',
      email: 'alice@example.com',
      password: 'password123',
      confirmPassword: 'password123',
    });
    expect(withBlankNickname.success).toBe(true);
    if (withBlankNickname.success) {
      expect(withBlankNickname.data.nickname).toBeUndefined();
    }
  });

  it('rejects nicknames longer than 50 characters', () => {
    const result = signUpSchema.safeParse({
      nickname: 'a'.repeat(51),
      email: 'alice@example.com',
      password: 'password123',
      confirmPassword: 'password123',
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe(
        'Nickname must be 50 characters or fewer',
      );
    }
  });

  it('rejects missing or mismatched confirmPassword on sign-up', () => {
    const missing = signUpSchema.safeParse({
      email: 'alice@example.com',
      password: 'password123',
      confirmPassword: '',
    });
    expect(missing.success).toBe(false);
    if (!missing.success) {
      expect(missing.error.issues[0]?.message).toBe(
        'Please confirm your password',
      );
    }

    const mismatch = signUpSchema.safeParse({
      email: 'alice@example.com',
      password: 'password123',
      confirmPassword: 'differentPassword',
    });
    expect(mismatch.success).toBe(false);
    if (!mismatch.success) {
      expect(mismatch.error.issues[0]?.message).toBe('Passwords do not match');
    }
  });

  it('rejects passwords shorter than 8 characters', () => {
    const shortPassword = {
      email: 'alice@example.com',
      password: 'short',
      confirmPassword: 'short',
    };
    const signUpResult = signUpSchema.safeParse(shortPassword);
    const signInResult = signInSchema.safeParse(shortPassword);

    expect(signUpResult.success).toBe(false);
    expect(signInResult.success).toBe(false);
    if (!signUpResult.success) {
      expect(signUpResult.error.issues[0]?.message).toBe(
        'Password must be at least 8 characters',
      );
    }
  });

  it('rejects invalid email addresses', () => {
    const invalidEmail = {
      email: 'not-an-email',
      password: 'password123',
      confirmPassword: 'password123',
    };
    expect(signUpSchema.safeParse(invalidEmail).success).toBe(false);
    expect(
      passwordResetSchema.safeParse({ email: 'not-an-email' }).success,
    ).toBe(false);
  });

  it('requires non-empty password for account collision linking', () => {
    expect(accountLinkSchema.safeParse({ password: '' }).success).toBe(false);
    expect(accountLinkSchema.safeParse({ password: 'secret' }).success).toBe(
      true,
    );
  });
});
