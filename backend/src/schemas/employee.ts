import { z } from 'zod';

const emailValidation = z
  .string()
  .trim()
  .toLowerCase()
  .max(255, 'Email must be at most 255 characters')
  .regex(/^\S+$/, 'Email must not contain spaces')
  .email('Invalid email address');

export const createEmployeeSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').regex(/^[^0-9]+$/, 'Name cannot contain numbers'),
  email: emailValidation,
  phone: z.string().optional(),
  department: z.string().optional(),
  role: z.string().optional(),
  salary: z.number().optional(),
  status: z.enum(['active', 'resigned']).default('active').optional(),
  joiningDate: z.string().date("Must be a valid date").optional(),
  dob: z.string().date("Must be a valid date").optional(),
  gender: z.enum(['Male', 'Female', 'Other']).optional(),
  photo: z.string().url("Must be a valid URL").optional(),
  address: z.string().optional(),
});
