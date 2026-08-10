import React, { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, Save } from 'lucide-react';
import { updateContactSchema, UpdateContactFormData } from '../validation/contactSchema';
import { useContact, useContactMutations } from '../hooks/useContacts';

export const EditContactPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { contact, loading: loadingContact } = useContact(id);
  const { updateContact, loading: saving } = useContactMutations();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm<UpdateContactFormData>({
    resolver: zodResolver(updateContactSchema),
  });

  useEffect(() => {
    if (contact) {
      reset({
        firstName: contact.firstName,
        lastName: contact.lastName,
        email: contact.email,
        phone: contact.phone || '',
        mobile: contact.mobile || '',
        designation: contact.designation || '',
        department: contact.department || '',
        linkedinUrl: contact.linkedinUrl || '',
        birthday: contact.birthday || '',
        preferredCommunication: contact.preferredCommunication,
        isPrimary: contact.isPrimary,
        status: contact.status,
        notes: contact.notes || ''
      });
    }
  }, [contact, reset]);

  const onSubmit = async (data: UpdateContactFormData) => {
    if (!id) return;
    try {
      await updateContact(id, data);
    } catch (err) {
      // Error handled by hook
    }
  };

  if (loadingContact) {
    return <div className="text-center py-12 text-crm-muted">Loading contact details...</div>;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate(-1)}
            className="p-2 bg-crm-surface border border-crm-border rounded-lg text-crm-muted hover:text-crm-text transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-crm-text">Edit Contact</h1>
            <p className="text-sm text-crm-muted">Update details for {contact?.firstName} {contact?.lastName}</p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="bg-crm-card border border-crm-border rounded-xl p-6 space-y-6">
          <h2 className="text-lg font-semibold text-crm-text border-b border-crm-border pb-2">Basic Information</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-crm-muted mb-1">Customer</label>
              <input
                type="text"
                value={contact?.companyName || ''}
                disabled
                className="w-full bg-crm-surface/50 border border-crm-border rounded-lg px-4 py-2 text-sm text-crm-muted cursor-not-allowed"
              />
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
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-crm-muted mb-1">Department</label>
              <input
                {...register('department')}
                className="w-full bg-crm-surface border border-crm-border rounded-lg px-4 py-2 text-sm text-crm-text focus:outline-none focus:border-crm-primary"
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
                className="w-full bg-crm-surface border border-crm-border rounded-lg px-4 py-2 text-sm text-crm-text focus:outline-none focus:border-crm-primary"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-crm-muted mb-1">Mobile</label>
              <input
                {...register('mobile')}
                className="w-full bg-crm-surface border border-crm-border rounded-lg px-4 py-2 text-sm text-crm-text focus:outline-none focus:border-crm-primary"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-crm-muted mb-1">LinkedIn Profile URL</label>
            <input
              {...register('linkedinUrl')}
              type="url"
              className="w-full bg-crm-surface border border-crm-border rounded-lg px-4 py-2 text-sm text-crm-text focus:outline-none focus:border-crm-primary"
            />
            {errors.linkedinUrl && <p className="text-crm-danger text-xs mt-1">{errors.linkedinUrl.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-crm-muted mb-1">Status</label>
            <select
              {...register('status')}
              className="w-full bg-crm-surface border border-crm-border rounded-lg px-4 py-2 text-sm text-crm-text focus:outline-none focus:border-crm-primary"
            >
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-crm-muted mb-1">Notes</label>
            <textarea maxLength={500}
              {...register('notes')}
              rows={3}
              className="w-full bg-crm-surface border border-crm-border rounded-lg px-4 py-2 text-sm text-crm-text focus:outline-none focus:border-crm-primary resize-none"></textarea>
          </div>
        </div>

        <div className="flex justify-end gap-4">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="px-6 py-2 bg-crm-surface border border-crm-border rounded-lg font-medium text-crm-text hover:bg-crm-border transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-6 py-2 bg-crm-primary hover:bg-crm-primary-hover rounded-lg font-medium text-white transition-colors disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
};
