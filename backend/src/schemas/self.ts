import { z } from 'zod';

export const updateProfileSchema = z.object({
  phone: z.string().max(10, 'Phone number must be at most 10 characters').optional().nullable(),
  address: z.string().optional().nullable(),
  dob: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date format (YYYY-MM-DD)").optional().nullable(),
  gender: z.enum(['male', 'female']).optional().nullable(),
  photo: z.string().optional().nullable(),
});
