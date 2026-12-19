import { describe, expect, it } from 'vitest';
import {
  getAvatarInitials,
  UpdatePersonalProfileSchema,
} from '@insurance-agent/shared';

describe('getAvatarInitials', () => {
  it('returns first and last initials for multi-word names', () => {
    expect(getAvatarInitials('John Doe')).toBe('JD');
    expect(getAvatarInitials('Tan Wei Ming')).toBe('TM');
  });

  it('returns first two characters for single-word names', () => {
    expect(getAvatarInitials('Alex')).toBe('AL');
    expect(getAvatarInitials('z')).toBe('Z');
  });

  it('derives initials from email local part', () => {
    expect(getAvatarInitials('john.doe@example.com')).toBe('JD');
    expect(getAvatarInitials('nazri@example.com')).toBe('NA');
  });

  it('returns empty string for blank or missing values', () => {
    expect(getAvatarInitials('')).toBe('');
    expect(getAvatarInitials('   ')).toBe('');
    expect(getAvatarInitials(null)).toBe('');
    expect(getAvatarInitials(undefined)).toBe('');
  });
});

describe('UpdatePersonalProfileSchema', () => {
  it('accepts valid personal profile payload with defaults', () => {
    const parsed = UpdatePersonalProfileSchema.parse({
      fullName: '  John Doe  ',
      preferredName: 'John',
      dateOfBirth: '1990-05-14',
      gender: 'MALE',
    });

    expect(parsed.fullName).toBe('John Doe');
    expect(parsed.unitSystem).toBe('METRIC');
    expect(parsed.themePreference).toBe('SYSTEM');
  });

  it('rejects empty full name and malformed date of birth', () => {
    const emptyName = UpdatePersonalProfileSchema.safeParse({
      fullName: '   ',
    });
    expect(emptyName.success).toBe(false);

    const badDob = UpdatePersonalProfileSchema.safeParse({
      fullName: 'John Doe',
      dateOfBirth: '14/05/1990',
    });
    expect(badDob.success).toBe(false);
  });

  it('does not include NRIC or FIN fields', () => {
    const keys = Object.keys(UpdatePersonalProfileSchema.shape);
    expect(keys.some((key) => /nric|fin/i.test(key))).toBe(false);
  });
});
