import { z } from 'zod';

export const contactSchema = z.object({
  customerId: z.number({ required_error: 'Customer is required' }).min(1, 'Customer is required'),
  firstName: z.string().min(1, 'First name is required').max(50, 'First name cannot exceed 50 characters'),
  lastName: z.string().min(1, 'Last name is required').max(50, 'Last name cannot exceed 50 characters'),
  email: z.string().email('Invalid email address').max(150, 'Email cannot exceed 150 characters'),
  phone: z.string().max(20, 'Phone cannot exceed 20 characters').optional().or(z.literal('')),
  mobile: z.string().max(20, 'Mobile cannot exceed 20 characters').optional().or(z.literal('')),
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
