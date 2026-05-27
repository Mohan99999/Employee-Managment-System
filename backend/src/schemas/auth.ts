import { z } from 'zod';

const emailValidation = z
  .string()
  .trim()
  .toLowerCase()
  .max(255, 'Email must be at most 255 characters')
  .regex(/^\S+$/, 'Email must not contain spaces')
  .email('Invalid email address');

const passwordValidation = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
  .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
  .regex(/[0-9]/, 'Password must contain at least one number')
  .regex(/[^A-Za-z0-9]/, 'Password must contain at least one special character');

export const signupSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').regex(/^[^0-9]+$/, 'Name cannot contain numbers'),
  email: emailValidation,
  password: passwordValidation,
});

export const loginSchema = z.object({
  email: emailValidation,
  password: z.string().min(1, 'Password is required'),
});

export const verifyEmailSchema = z.object({
  email: emailValidation,
  code: z.string().length(6, 'Verification code must be 6 digits'),
});

export const forgotPasswordSchema = z.object({
  email: emailValidation,
});

export const resetPasswordSchema = z.object({
  email: emailValidation,
  code: z.string().length(6, 'Verification code must be 6 digits'),
  newPassword: passwordValidation,
});

export const updatePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: passwordValidation,
});
