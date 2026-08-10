import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, Save } from 'lucide-react';
import { contactSchema, ContactFormData } from '../validation/contactSchema';
import { useContactMutations } from '../hooks/useContacts';
import { api } from '../../../services/api';

export const CreateContactPage: React.FC = () => {
  const navigate = useNavigate();
  const { createContact, loading } = useContactMutations();
  const [customers, setCustomers] = useState<any[]>([]);

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<ContactFormData>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      preferredCommunication: 'EMAIL',
      isPrimary: false,
      status: 'ACTIVE'
    }
  });

  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        const res = await api.get('/api/customers', { params: { size: 100 } });
        setCustomers(res.data.data?.content || []);
      } catch (err) {
        console.error('Failed to load customers', err);
      }
    };
    fetchCustomers();
  }, []);

  const onSubmit = async (data: ContactFormData) => {
    try {
      await createContact(data);
    } catch (err) {
      // Error is handled by hook
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate('/contacts')}
            className="p-2 bg-crm-surface border border-crm-border rounded-lg text-crm-muted hover:text-crm-text transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-crm-text">Create Contact</h1>
            <p className="text-sm text-crm-muted">Add a new contact to a customer account</p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="bg-crm-card border border-crm-border rounded-xl p-6 space-y-6">
          <h2 className="text-lg font-semibold text-crm-text border-b border-crm-border pb-2">Basic Information</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-crm-muted mb-1">Customer *</label>
              <select
                {...register('customerId', { valueAsNumber: true })}
                className="w-full bg-crm-surface border border-crm-border rounded-lg px-4 py-2 text-sm text-crm-text focus:outline-none focus:border-crm-primary"
              >
                <option value="">Select a customer...</option>
                {customers.map(c => (
                  <option key={c.id} value={c.id}>{c.companyName}</option>
                ))}
              </select>
              {errors.customerId && <p className="text-crm-danger text-xs mt-1">{errors.customerId.message}</p>}
            </div>

            <div className="flex items-end mb-2 gap-2">
              <input type="checkbox" id="isPrimary" {...register('isPrimary')} className="w-4 h-4 rounded border-crm-border bg-crm-surface text-crm-primary" />
              <label htmlFor="isPrimary" className="text-sm font-medium text-crm-text">Primary Contact for Customer</label>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-crm-muted mb-1">First Name *</label>
              <input
                {...register('firstName')}
                maxLength={15}
                className="w-full bg-crm-surface border border-crm-border rounded-lg px-4 py-2 text-sm text-crm-text focus:outline-none focus:border-crm-primary"
                placeholder="John"
              />
              {errors.firstName && <p className="text-crm-danger text-xs mt-1">{errors.firstName.message}</p>}
              <p className="text-[10px] text-crm-muted mt-0.5">Letters only • Max 15 chars</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-crm-muted mb-1">Last Name *</label>
              <input
                {...register('lastName')}
                maxLength={15}
                className="w-full bg-crm-surface border border-crm-border rounded-lg px-4 py-2 text-sm text-crm-text focus:outline-none focus:border-crm-primary"
                placeholder="Doe"
              />
              {errors.lastName && <p className="text-crm-danger text-xs mt-1">{errors.lastName.message}</p>}
              <p className="text-[10px] text-crm-muted mt-0.5">Letters only • Max 15 chars</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-crm-muted mb-1">Designation</label>
              <input
                {...register('designation')}
                className="w-full bg-crm-surface border border-crm-border rounded-lg px-4 py-2 text-sm text-crm-text focus:outline-none focus:border-crm-primary"
                placeholder="e.g. Director of IT"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-crm-muted mb-1">Department</label>
              <input
                {...register('department')}
                className="w-full bg-crm-surface border border-crm-border rounded-lg px-4 py-2 text-sm text-crm-text focus:outline-none focus:border-crm-primary"
                placeholder="e.g. Engineering"
              />
            </div>
          </div>
        </div>

        <div className="bg-crm-card border border-crm-border rounded-xl p-6 space-y-6">
          <h2 className="text-lg font-semibold text-crm-text border-b border-crm-border pb-2">Contact Details</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-crm-muted mb-1">Email *</label>
              <input
                {...register('email')}
                type="email"
                maxLength={35}
                className="w-full bg-crm-surface border border-crm-border rounded-lg px-4 py-2 text-sm text-crm-text focus:outline-none focus:border-crm-primary"
                placeholder="john.doe@example.com"
              />
              {errors.email && <p className="text-crm-danger text-xs mt-1">{errors.email.message}</p>}
              <p className="text-[10px] text-crm-muted mt-0.5">Max 35 characters</p>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-crm-muted mb-1">Preferred Communication</label>
              <select
                {...register('preferredCommunication')}
                className="w-full bg-crm-surface border border-crm-border rounded-lg px-4 py-2 text-sm text-crm-text focus:outline-none focus:border-crm-primary"
              >
                <option value="EMAIL">Email</option>
                <option value="PHONE">Phone</option>
                <option value="SMS">SMS</option>
                <option value="WHATSAPP">WhatsApp</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-crm-muted mb-1">Phone</label>
              <input
                {...register('phone')}
                maxLength={10}
                inputMode="numeric"
                className="w-full bg-crm-surface border border-crm-border rounded-lg px-4 py-2 text-sm text-crm-text focus:outline-none focus:border-crm-primary"
                placeholder="10-digit number"
              />
              <p className="text-[10px] text-crm-muted mt-0.5">Digits only • 10 numbers</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-crm-muted mb-1">Mobile</label>
              <input
                {...register('mobile')}
                maxLength={10}
                inputMode="numeric"
                className="w-full bg-crm-surface border border-crm-border rounded-lg px-4 py-2 text-sm text-crm-text focus:outline-none focus:border-crm-primary"
                placeholder="10-digit number"
              />
              <p className="text-[10px] text-crm-muted mt-0.5">Digits only • 10 numbers</p>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-crm-muted mb-1">LinkedIn Profile URL</label>
            <input
              {...register('linkedinUrl')}
              type="url"
              className="w-full bg-crm-surface border border-crm-border rounded-lg px-4 py-2 text-sm text-crm-text focus:outline-none focus:border-crm-primary"
              placeholder="https://linkedin.com/in/johndoe"
            />
            {errors.linkedinUrl && <p className="text-crm-danger text-xs mt-1">{errors.linkedinUrl.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-crm-muted mb-1">Notes</label>
            <textarea maxLength={500}
              {...register('notes')}
              rows={3}
              className="w-full bg-crm-surface border border-crm-border rounded-lg px-4 py-2 text-sm text-crm-text focus:outline-none focus:border-crm-primary resize-none"
              placeholder="Additional information..."></textarea>
          </div>
        </div>

        <div className="flex justify-end gap-4">
          <button
            type="button"
            onClick={() => navigate('/contacts')}
            className="px-6 py-2 bg-crm-surface border border-crm-border rounded-lg font-medium text-crm-text hover:bg-crm-border transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 px-6 py-2 bg-crm-primary hover:bg-crm-primary-hover rounded-lg font-medium text-white transition-colors disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {loading ? 'Saving...' : 'Save Contact'}
          </button>
        </div>
      </form>
    </div>
  );
};
