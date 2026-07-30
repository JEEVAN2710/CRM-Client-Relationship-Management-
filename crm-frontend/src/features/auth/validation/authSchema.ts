import { z } from 'zod';

export const loginSchema = z.object({
  email: z
    .string()
    .min(1, 'Email address is required')
    .max(35, 'Email address cannot exceed 35 characters')
    .email('Please enter a valid email address (e.g. user@company.com)')
    .regex(/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/, 'Please enter a valid email address (e.g. user@company.com)'),
  password: z
    .string()
    .min(1, 'Password is required')
    .min(6, 'Password must be at least 6 characters')
    .max(16, 'Password cannot exceed 16 characters'),
});

export type LoginFormValues = z.infer<typeof loginSchema>;

export const registerSchema = z.object({
  firstName: z
    .string()
    .min(1, 'First name is required')
    .max(50, 'First name cannot exceed 50 characters'),
  lastName: z
    .string()
    .min(1, 'Last name is required')
    .max(50, 'Last name cannot exceed 50 characters'),
  email: z
    .string()
    .min(1, 'Email is required')
    .max(35, 'Email address cannot exceed 35 characters')
    .email('Invalid email address format'),
  phone: z
    .string()
    .optional()
    .refine(
      (val) => !val || /^\+?[0-9]{7,15}$/.test(val),
      'Phone number must be valid digits (7-15 characters)'
    ),
  password: z
    .string()
    .min(6, 'Password must be at least 6 characters')
    .max(16, 'Password cannot exceed 16 characters'),
  role: z.enum(['ADMIN', 'MANAGER', 'SALES', 'SUPPORT'], {
    required_error: 'Please select a role',
  }),
});

export type RegisterFormValues = z.infer<typeof registerSchema>;
