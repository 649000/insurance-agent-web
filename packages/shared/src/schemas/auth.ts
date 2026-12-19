import { z } from 'zod';

// Avoid Zod v4 Function("") JIT probe so strict CSP (no 'unsafe-eval') is preserved.
z.config({ jitless: true });

export const MIN_PASSWORD_LENGTH = 8;

export const emailSchema = z
  .string()
  .trim()
  .min(1, 'Email address is required')
  .email('Please enter a valid email address');

export const passwordSchema = z
  .string()
  .min(
    MIN_PASSWORD_LENGTH,
    `Password must be at least ${MIN_PASSWORD_LENGTH} characters`
  );

export const MAX_NICKNAME_LENGTH = 50;

export const nicknameSchema = z
  .string()
  .trim()
  .max(
    MAX_NICKNAME_LENGTH,
    `Nickname must be ${MAX_NICKNAME_LENGTH} characters or fewer`
  )
  .optional()
  .transform((value) => (value && value.length > 0 ? value : undefined));

export const signUpSchema = z
  .object({
    nickname: nicknameSchema,
    email: emailSchema,
    password: passwordSchema,
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export type SignUpInput = z.infer<typeof signUpSchema>;

export const signInSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
});

export type SignInInput = z.infer<typeof signInSchema>;

export const passwordResetSchema = z.object({
  email: emailSchema,
});

export type PasswordResetInput = z.infer<typeof passwordResetSchema>;

export const accountLinkSchema = z.object({
  password: z.string().min(1, 'Please enter your existing password'),
});

export type AccountLinkInput = z.infer<typeof accountLinkSchema>;

export const reauthenticatePasswordSchema = z.object({
  password: z.string().min(1, 'Please enter your current password'),
});

export type ReauthenticatePasswordInput = z.infer<
  typeof reauthenticatePasswordSchema
>;

export const passwordUpdateSchema = z
  .object({
    newPassword: passwordSchema,
    confirmPassword: z.string().min(1, 'Please confirm your new password'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export type PasswordUpdateInput = z.infer<typeof passwordUpdateSchema>;

export const changeEmailSchema = z.object({
  newEmail: emailSchema,
});

export type ChangeEmailInput = z.infer<typeof changeEmailSchema>;

export const totpCodeSchema = z.object({
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/, 'Please enter a valid 6-digit authenticator code'),
});

export type TotpCodeInput = z.infer<typeof totpCodeSchema>;
