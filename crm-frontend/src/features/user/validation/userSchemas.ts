import { z } from 'zod';

const nameValidator = z
  .string()
  .min(1, 'This field is required')
  .max(15, 'Max 15 characters allowed')
  .regex(/^[a-zA-Z\s]+$/, 'Only letters and spaces are allowed');

const phoneValidator = z
  .string()
  .regex(/^\d{10}$/, 'Phone must be exactly 10 digits (numbers only)')
  .optional()
  .or(z.literal(''));

export const createUserSchema = z.object({
  firstName: nameValidator,
  lastName: nameValidator,
  email: z
    .string()
    .min(1, 'Email is required')
    .max(36, 'Email cannot exceed 36 characters')
    .email('Invalid email address format'),
  phone: phoneValidator,
  password: z
    .string()
    .min(6, 'Password must be at least 6 characters'),
  role: z.enum(['ADMIN', 'CRM_MANAGER', 'HR_MANAGER', 'HR_EXECUTIVE', 'SALES', 'SALES_MANAGER', 'SUPPORT'], {
    required_error: 'Please select a role',
  }),
});

export type CreateUserFormValues = z.infer<typeof createUserSchema>;

export const updateUserSchema = z.object({
  firstName: nameValidator,
  lastName: nameValidator,
  phone: phoneValidator,
  role: z.enum(['ADMIN', 'CRM_MANAGER', 'HR_MANAGER', 'HR_EXECUTIVE', 'SALES', 'SALES_MANAGER', 'SUPPORT'], {
    required_error: 'Please select a role',
  }),
});

export type UpdateUserFormValues = z.infer<typeof updateUserSchema>;

