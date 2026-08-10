import { z } from 'zod';

export const loginSchema = z.object({
  email: z
    .string()
    .min(1, 'Email address is required')
    .max(36, 'Email address cannot exceed 36 characters')
    .email('Please enter a valid email address (e.g. user@company.com)')
    .regex(/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/, 'Please enter a valid email address (e.g. user@company.com)'),
  password: z
    .string()
    .min(1, 'Password is required')
    .min(6, 'Password must be at least 6 characters')
    .max(16, 'Password cannot exceed 16 characters'),
});

export type LoginFormValues = z.infer<typeof loginSchema>;

  const nameValidator = z
    .string()
    .min(1, 'This field is required')
    .max(15, 'Max 15 characters allowed')
    .regex(/^[a-zA-Z\s]+$/, 'Only letters and spaces are allowed');

export const registerSchema = z.object({
  firstName: nameValidator,
  lastName: nameValidator,
  email: z
    .string()
    .min(1, 'Email is required')
    .max(36, 'Email address cannot exceed 36 characters')
    .email('Invalid email address format'),
  phone: z
    .string()
    .optional()
    .refine(
      (val) => !val || /^\\d{10}$/.test(val),
      'Phone number must be exactly 10 digits'
    ),
  password: z
    .string()
    .min(6, 'Password must be at least 6 characters')
    .max(16, 'Password cannot exceed 16 characters'),
  role: z.enum(['ADMIN', 'CRM_MANAGER', 'HR_MANAGER', 'HR_EXECUTIVE', 'SALES', 'SALES_MANAGER', 'SUPPORT'], {
    required_error: 'Please select a role',
  }),
});

export type RegisterFormValues = z.infer<typeof registerSchema>;

