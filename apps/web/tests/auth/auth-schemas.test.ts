import { describe, it, expect } from 'vitest';
import {
  signUpSchema,
  signInSchema,
  passwordResetSchema,
  accountLinkSchema,
} from '@insurance-agent/shared';

describe('Auth Zod Schemas', () => {
  it('accepts valid email and 8+ character password for sign-up and sign-in', () => {
    const valid = { email: 'alice@example.com', password: 'password123' };
    expect(signUpSchema.safeParse(valid).success).toBe(true);
    expect(signInSchema.safeParse(valid).success).toBe(true);
  });

  it('rejects passwords shorter than 8 characters', () => {
    const shortPassword = { email: 'alice@example.com', password: 'short' };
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
    const invalidEmail = { email: 'not-an-email', password: 'password123' };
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
