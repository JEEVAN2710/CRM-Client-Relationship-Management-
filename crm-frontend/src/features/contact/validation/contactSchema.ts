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

export const contactSchema = z.object({
  customerId: z.number({ required_error: 'Customer is required' }).min(1, 'Customer is required'),
  firstName: nameValidator,
  lastName: nameValidator,
  email: z.string().email('Invalid email address').max(36, 'Email cannot exceed 36 characters'),
  phone: phoneValidator,
  mobile: phoneValidator,
  designation: z.string().max(100, 'Designation cannot exceed 100 characters').optional().or(z.literal('')),
  department: z.string().max(100, 'Department cannot exceed 100 characters').optional().or(z.literal('')),
  linkedinUrl: z.string().url('Invalid URL').max(255).optional().or(z.literal('')),
  birthday: z.string().optional().or(z.literal('')),
  preferredCommunication: z.enum(['EMAIL', 'PHONE', 'SMS', 'WHATSAPP']).default('EMAIL'),
  isPrimary: z.boolean().default(false),
  status: z.enum(['ACTIVE', 'INACTIVE']).default('ACTIVE'),
  notes: z.string().optional().or(z.literal(''))
});

export const updateContactSchema = contactSchema.omit({ customerId: true });

export type ContactFormData = z.infer<typeof contactSchema>;
export type UpdateContactFormData = z.infer<typeof updateContactSchema>;
