import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';
import { leadApi } from '../api/leadApi';
import { CreateLeadData } from '../types';
import { toast } from 'react-hot-toast';
import { api } from '../../../services/api';
import { useAuth } from '../../auth/hooks/useAuth';

export const CreateLeadPage: React.FC = () => {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [users, setUsers] = useState<any[]>([]);
  const { currentUser } = useAuth();
  const userRole = currentUser?.role || 'SUPPORT';
  const canAssign = userRole === 'ADMIN' || userRole === 'SALES_MANAGER';

  const [formData, setFormData] = useState<CreateLeadData>({
    companyName: '',
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    website: '',
    industry: '',
    leadSource: 'WEBSITE',
    estimatedValue: undefined,
    assignedToId: undefined,
    rating: undefined,
    city: '',
    state: '',
    country: '',
    description: ''
  });

  useEffect(() => {
    // Only fetch users if admin/manager (Sales/Support get 403)
    if (!canAssign) return;
    const fetchUsers = async () => {
      try {
        const res = await api.get('/api/users', { params: { page: 0, size: 100 } });
        setUsers(res.data?.data?.content || res.data?.content || []);
      } catch (err) {
        console.error('Failed to load users', err);
      }
    };
    fetchUsers();
  }, [canAssign]);

  // Allow only letters and spaces for name fields (max 15 chars)
  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    const cleaned = value.replace(/[^a-zA-Z\s]/g, '').slice(0, 15);
    setFormData(prev => ({ ...prev, [name]: cleaned }));
  };

  // Allow only digits for phone field (max 10 digits)
  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const cleaned = e.target.value.replace(/\D/g, '').slice(0, 10);
    setFormData(prev => ({ ...prev, phone: cleaned }));
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const res = await leadApi.createLead({
        ...formData,
        estimatedValue: formData.estimatedValue ? Number(formData.estimatedValue) : undefined,
        assignedToId: formData.assignedToId ? Number(formData.assignedToId) : undefined
      });
      toast.success('Lead created successfully!');
      navigate(`/leads/${res.data.id}`);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to create lead');
    } finally {
      setIsSubmitting(false);
    }
  };

  const labelCls = "block text-xs font-semibold text-crm-muted uppercase tracking-wider mb-1.5";
  const inputCls = "w-full bg-crm-surface border border-crm-border rounded-lg px-4 py-2.5 text-sm text-crm-text focus:outline-none focus:border-crm-primary transition-colors placeholder:text-crm-muted/50";

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-10">
      <div className="flex items-center gap-4">
        <button onClick={() => navigate('/leads')} className="p-2 bg-crm-surface border border-crm-border rounded-lg text-crm-muted hover:text-crm-text transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-crm-text">Create New Lead</h1>
          <p className="text-crm-muted text-sm mt-1">Enter the details of the potential customer.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="crm-card p-6 space-y-6">
          <h3 className="text-sm font-bold text-crm-text border-b border-crm-border pb-2">Primary Details</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className={labelCls}>Company Name *</label>
              <input type="text" name="companyName" required maxLength={20} value={formData.companyName} onChange={handleNameChange} className={inputCls} placeholder="e.g. Acme Corp" />
              <p className="text-[10px] text-crm-muted mt-1">Letters & spaces only • Max 15 characters</p>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelCls}>First Name *</label>
                <input type="text" name="firstName" required maxLength={20} value={formData.firstName} onChange={handleNameChange} className={inputCls} placeholder="John" />
                <p className="text-[10px] text-crm-muted mt-1">Letters only • Max 15 chars</p>
              </div>
              <div>
                <label className={labelCls}>Last Name *</label>
                <input type="text" name="lastName" required maxLength={20} value={formData.lastName} onChange={handleNameChange} className={inputCls} placeholder="Doe" />
                <p className="text-[10px] text-crm-muted mt-1">Letters only • Max 15 chars</p>
              </div>
            </div>

            <div>
              <label className={labelCls}>Email *</label>
              <input type="email" name="email" required maxLength={35} value={formData.email} onChange={handleChange} className={inputCls} placeholder="john@example.com" />
              <p className="text-[10px] text-crm-muted mt-1">Max 35 characters</p>
            </div>

            <div>
              <label className={labelCls}>Phone *</label>
              <input type="text" name="phone" pattern="\\d{10}" title="Must be exactly 10 digits" required maxLength={10} value={formData.phone} onChange={handlePhoneChange} className={inputCls} placeholder="10-digit number" inputMode="numeric" />
              <p className="text-[10px] text-crm-muted mt-1">Digits only • Exactly 10 numbers</p>
            </div>
          </div>
        </div>

        <div className="crm-card p-6 space-y-6">
          <h3 className="text-sm font-bold text-crm-text border-b border-crm-border pb-2">Additional Information</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className={labelCls}>Website</label>
              <input type="url" name="website" value={formData.website || ''} onChange={handleChange} className={inputCls} placeholder="https://example.com" />
            </div>
            <div>
              <label className={labelCls}>Industry</label>
              <input type="text" name="industry" value={formData.industry || ''} onChange={handleChange} className={inputCls} placeholder="e.g. Technology" />
            </div>
            <div>
              <label className={labelCls}>Estimated Value</label>
              <input type="number" name="estimatedValue" min="0" step="0.01" value={formData.estimatedValue || ''} onChange={handleChange} className={inputCls} placeholder="0.00" />
            </div>
            
            <div>
              <label className={labelCls}>Lead Source *</label>
              <select name="leadSource" required value={formData.leadSource} onChange={handleChange} className={inputCls}>
                <option value="WEBSITE">Website</option>
                <option value="EMAIL">Email</option>
                <option value="PHONE">Phone</option>
                <option value="REFERRAL">Referral</option>
                <option value="SOCIAL_MEDIA">Social Media</option>
                <option value="EVENT">Event</option>
                <option value="ADVERTISEMENT">Advertisement</option>
                <option value="MANUAL">Manual</option>
              </select>
            </div>
            
            <div>
              <label className={labelCls}>Rating</label>
              <select name="rating" value={formData.rating || ''} onChange={handleChange} className={inputCls}>
                <option value="">Select Rating</option>
                <option value="HOT">Hot</option>
                <option value="WARM">Warm</option>
                <option value="COLD">Cold</option>
              </select>
            </div>
            
            {canAssign && (
              <div>
                <label className={labelCls}>Assign To</label>
                <select name="assignedToId" value={formData.assignedToId || ''} onChange={handleChange} className={inputCls}>
                  <option value="">Unassigned</option>
                  {users.map(u => (
                    <option key={u.id} value={u.id}>{u.firstName} {u.lastName}</option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </div>

        <div className="crm-card p-6 space-y-6">
          <h3 className="text-sm font-bold text-crm-text border-b border-crm-border pb-2">Location & Notes</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className={labelCls}>City</label>
              <input type="text" name="city" value={formData.city || ''} onChange={handleChange} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>State/Province</label>
              <input type="text" name="state" value={formData.state || ''} onChange={handleChange} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Country</label>
              <input type="text" name="country" value={formData.country || ''} onChange={handleChange} className={inputCls} />
            </div>
            
            <div className="md:col-span-3">
              <label className={labelCls}>Description / Notes</label>
              <textarea maxLength={500} name="description" rows={4} value={formData.description || ''} onChange={handleChange} className={inputCls} placeholder="Add any initial notes here..." />
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-4">
          <button type="button" onClick={() => navigate('/leads')} className="px-6 py-2.5 rounded-lg text-sm font-medium text-crm-muted hover:text-crm-text transition-colors border border-crm-border bg-crm-surface hover:bg-crm-card">
            Cancel
          </button>
          <button type="submit" disabled={isSubmitting} className="flex items-center gap-2 px-6 py-2.5 bg-crm-primary text-white rounded-lg hover:bg-crm-primary-hover transition-colors shadow-lg shadow-crm-primary/20 text-sm font-medium disabled:opacity-50">
            <Save className="w-4 h-4" />
            {isSubmitting ? 'Saving...' : 'Create Lead'}
          </button>
        </div>
      </form>
    </div>
  );
};

