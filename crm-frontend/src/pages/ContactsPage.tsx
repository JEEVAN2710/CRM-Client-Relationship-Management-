import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, Mail, Phone, Building2, Users2, X } from 'lucide-react';
import { api } from '../services/api';
import toast from 'react-hot-toast';

export interface ContactItem {
  id: number;
  contactCode?: string;
  firstName: string;
  lastName: string;
  designation?: string;
  department?: string;
  email?: string;
  phone?: string;
  companyName?: string;
  isPrimary?: boolean;
}

interface CustomerOption {
  id: number;
  name: string;
}

export const ContactsPage: React.FC = () => {
  const [contacts, setContacts] = useState<ContactItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Modal & Option state
  const [customers, setCustomers] = useState<CustomerOption[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    designation: '',
    department: '',
    preferredCommunication: 'EMAIL',
    customerId: '',
  });

  const fetchContacts = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.get('/api/contacts', { params: { page: 0, size: 100 } });
      const content = res.data?.data?.content || [];
      setContacts(content);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to fetch contacts');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContacts();
  }, []);

  const openModal = async () => {
    setIsModalOpen(true);
    let currentCustomerList: CustomerOption[] = [];

    // Fetch existing customers behind the scenes
    try {
      const custRes = await api.get('/api/customers', { params: { page: 0, size: 100 } });
      const custs = custRes.data?.data?.content || [];
      currentCustomerList = custs.map((c: any) => ({
        id: c.id,
        name: c.companyName || c.contactPerson || `Customer #${c.id}`,
      }));
    } catch (e) {
      console.warn('Failed to fetch customers', e);
    }

    // If no customers exist in DB, auto-create a default customer with valid CustomerType 'BUSINESS'
    if (currentCustomerList.length === 0) {
      try {
        const createCustRes = await api.post('/api/customers', {
          companyName: 'Acme Corporation',
          contactPerson: 'Default Contact',
          email: 'contact@acme.com',
          phone: '+1 555-0199',
          city: 'New York',
          country: 'USA',
          customerType: 'BUSINESS',
          status: 'ACTIVE',
        });
        const createdCust = createCustRes.data?.data;
        if (createdCust) {
          currentCustomerList = [{ id: createdCust.id, name: createdCust.companyName }];
        }
      } catch (err) {
        console.warn('Auto-create default customer failed', err);
      }
    }

    setCustomers(currentCustomerList);
    setFormData(prev => ({
      ...prev,
      customerId: currentCustomerList.length > 0 ? String(currentCustomerList[0].id) : '1',
    }));
  };

  const handleCreateContact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.firstName.trim() || !formData.lastName.trim()) {
      toast.error('First Name and Last Name are required');
      return;
    }
    try {
      setSubmitting(true);
      const payload = {
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        email: formData.email.trim() || undefined,
        phone: formData.phone.trim() || undefined,
        designation: formData.designation.trim() || undefined,
        department: formData.department.trim() || undefined,
        preferredCommunication: formData.preferredCommunication,
        customerId: Number(formData.customerId) || (customers[0]?.id ?? 1),
      };

      await api.post('/api/contacts', payload);
      toast.success('Contact added successfully!');
      setIsModalOpen(false);
      fetchContacts();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to add contact');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-crm-text mb-1">Contacts</h1>
          <p className="text-crm-muted text-sm">
            {loading ? 'Loading…' : `${contacts.length} total contacts`}
          </p>
        </div>
        <button
          onClick={openModal}
          className="bg-crm-primary hover:bg-crm-primary-hover text-white flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors shadow-lg shadow-crm-primary/20"
        >
          <Plus className="w-4 h-4" />
          Add Contact
        </button>
      </div>

      {/* Loading Skeleton */}
      {loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="crm-card p-6 animate-pulse">
              <div className="flex items-start gap-4 mb-4">
                <div className="w-14 h-14 rounded-full bg-crm-border flex-shrink-0" />
                <div className="flex-1">
                  <div className="h-5 bg-crm-border rounded w-3/4 mb-2" />
                  <div className="h-3 bg-crm-border rounded w-1/2" />
                </div>
              </div>
              <div className="space-y-3">
                <div className="h-3 bg-crm-border rounded w-full" />
                <div className="h-3 bg-crm-border rounded w-2/3" />
                <div className="h-3 bg-crm-border rounded w-3/4" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Error state */}
      {error && !loading && (
        <div className="crm-card p-6 text-center text-red-400 text-sm">
          {error}
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && contacts.length === 0 && (
        <div className="crm-card flex flex-col items-center justify-center py-24 gap-4">
          <Users2 className="w-16 h-16 text-crm-border" />
          <div className="text-center">
            <p className="font-semibold text-crm-text text-base mb-1">No contacts created yet</p>
            <p className="text-crm-muted text-sm mb-4">
              Click "+ Add Contact" above to create your first contact record.
            </p>
          </div>
        </div>
      )}

      {/* Contact Cards */}
      {!loading && !error && contacts.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {contacts.map((contact, i) => (
            <motion.div
              key={contact.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.2, delay: i * 0.05 }}
              className="crm-card p-6 flex flex-col justify-between"
            >
              <div className="flex items-start gap-4 mb-4">
                <div className="w-14 h-14 rounded-full bg-gradient-to-br from-crm-primary to-crm-accent flex items-center justify-center text-crm-text font-bold text-xl flex-shrink-0 shadow-lg shadow-crm-primary/20">
                  {contact.firstName.charAt(0)}{contact.lastName.charAt(0)}
                </div>
                <div>
                  <h3 className="text-lg font-bold text-crm-text">
                    {contact.firstName} {contact.lastName}
                  </h3>
                  <p className="text-sm text-crm-muted">{contact.designation || contact.department || 'Contact'}</p>
                </div>
              </div>

              <div className="space-y-3 mb-6 flex-1">
                {contact.companyName && (
                  <div className="flex items-center gap-3 text-sm text-crm-muted">
                    <Building2 className="w-4 h-4 text-crm-primary" />
                    <span className="truncate">{contact.companyName}</span>
                  </div>
                )}
                {contact.email && (
                  <div className="flex items-center gap-3 text-sm text-crm-muted">
                    <Mail className="w-4 h-4 text-crm-primary" />
                    <span className="truncate">{contact.email}</span>
                  </div>
                )}
                {contact.phone && (
                  <div className="flex items-center gap-3 text-sm text-crm-muted">
                    <Phone className="w-4 h-4 text-crm-primary" />
                    <span>{contact.phone}</span>
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-crm-border flex items-center justify-between mt-auto">
                <span className="text-xs text-crm-muted font-mono">{contact.contactCode || `CONT-${contact.id}`}</span>
                {contact.isPrimary && (
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
                    Primary
                  </span>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* CREATE CONTACT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="crm-card w-full max-w-lg p-6 relative flex flex-col gap-4 border border-crm-border shadow-2xl">
            <div className="flex items-center justify-between border-b border-crm-border pb-3">
              <h3 className="text-lg font-bold text-crm-text">Add New Contact</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-crm-muted hover:text-crm-text p-1 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateContact} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-crm-muted uppercase mb-1">First Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.firstName}
                    onChange={e => setFormData({ ...formData, firstName: e.target.value })}
                    placeholder="John"
                    className="w-full bg-crm-surface border border-crm-border rounded-lg px-3 py-2 text-sm text-crm-text focus:border-crm-primary focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-crm-muted uppercase mb-1">Last Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.lastName}
                    onChange={e => setFormData({ ...formData, lastName: e.target.value })}
                    placeholder="Doe"
                    className="w-full bg-crm-surface border border-crm-border rounded-lg px-3 py-2 text-sm text-crm-text focus:border-crm-primary focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-crm-muted uppercase mb-1">Email</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={e => setFormData({ ...formData, email: e.target.value })}
                    placeholder="john@company.com"
                    className="w-full bg-crm-surface border border-crm-border rounded-lg px-3 py-2 text-sm text-crm-text focus:border-crm-primary focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-crm-muted uppercase mb-1">Phone</label>
                  <input
                    type="text"
                    value={formData.phone}
                    onChange={e => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+1234567890"
                    className="w-full bg-crm-surface border border-crm-border rounded-lg px-3 py-2 text-sm text-crm-text focus:border-crm-primary focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-crm-muted uppercase mb-1">Designation</label>
                  <input
                    type="text"
                    value={formData.designation}
                    onChange={e => setFormData({ ...formData, designation: e.target.value })}
                    placeholder="Sales Manager"
                    className="w-full bg-crm-surface border border-crm-border rounded-lg px-3 py-2 text-sm text-crm-text focus:border-crm-primary focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-crm-muted uppercase mb-1">Department</label>
                  <input
                    type="text"
                    value={formData.department}
                    onChange={e => setFormData({ ...formData, department: e.target.value })}
                    placeholder="Operations"
                    className="w-full bg-crm-surface border border-crm-border rounded-lg px-3 py-2 text-sm text-crm-text focus:border-crm-primary focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-crm-border">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-crm-surface border border-crm-border text-sm text-crm-muted hover:text-crm-text"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 rounded-lg bg-crm-primary hover:bg-crm-primary-hover text-white text-sm font-medium transition-colors"
                >
                  {submitting ? 'Adding...' : 'Add Contact'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
