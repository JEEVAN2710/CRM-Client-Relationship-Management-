import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { ArrowLeft, Save, Loader2 } from 'lucide-react';
import api from '../../../services/api';
import { dealApi } from '../api/dealApi';
import { UpdateDealRequest } from '../../../types/crm.types';

export const EditDealPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [customers, setCustomers] = useState<any[]>([]);
  const [contacts, setContacts] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);

  const { register, handleSubmit, watch, formState: { errors }, reset } = useForm<UpdateDealRequest>();

  const value = watch('value') || 0;
  const probability = watch('probability') || 0;
  const expectedRevenue = (value * probability) / 100;
  const selectedCustomerId = watch('customerId');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [custRes, userRes, dealRes] = await Promise.all([
          api.get('/api/customers', { params: { size: 100 } }),
          api.get('/api/users', { params: { size: 100 } }),
          dealApi.getDealById(Number(id))
        ]);
        setCustomers(custRes.data.content || custRes.data.data?.content || []);
        setUsers(userRes.data.content || userRes.data.data?.content || []);
        
        const deal = dealRes;
        reset({
          title: deal.title,
          description: deal.description || '',
          customerId: deal.customerId,
          contactId: deal.contactId,
          value: deal.value,
          probability: deal.probability,
          closeDate: deal.closeDate || '',
          assignedToId: deal.assignedToId
        });
      } catch (error) {
        console.error('Failed to fetch data', error);
        alert('Failed to load deal data');
        navigate('/deals');
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchData();
  }, [id, reset, navigate]);

  useEffect(() => {
    if (selectedCustomerId) {
      api.get(`/api/contacts/customer/${selectedCustomerId}`, { params: { size: 100 } })
        .then(res => {
          setContacts(res.data.content || res.data.data?.content || []);
        })
        .catch(console.error);
    } else {
      setContacts([]);
    }
  }, [selectedCustomerId]);

  const onSubmit = async (data: UpdateDealRequest) => {
    try {
      setSubmitting(true);
      await dealApi.updateDeal(Number(id), data);
      navigate(`/deals/${id}`);
    } catch (error) {
      console.error('Failed to update deal', error);
      alert('Failed to update deal. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="h-full flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-crm-primary" /></div>;
  }

  return (
    <div className="h-full flex flex-col gap-6 max-w-3xl mx-auto w-full">
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate(-1)}
          className="p-2 hover:bg-crm-surface rounded-lg text-crm-muted hover:text-white transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-white">Edit Deal</h1>
          <p className="text-crm-muted text-sm mt-1">Update opportunity details</p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="bg-crm-card border border-crm-border rounded-xl p-6 space-y-6">
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="col-span-2">
            <label className="block text-sm font-medium text-crm-muted mb-2">Deal Title *</label>
            <input
              {...register('title', { required: 'Title is required' })}
              className="w-full bg-crm-surface border border-crm-border rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-crm-primary"
            />
            {errors.title && <p className="text-red-500 text-sm mt-1">{errors.title.message}</p>}
          </div>

          <div className="col-span-2">
            <label className="block text-sm font-medium text-crm-muted mb-2">Description</label>
            <textarea
              {...register('description')}
              rows={3}
              className="w-full bg-crm-surface border border-crm-border rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-crm-primary"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-crm-muted mb-2">Customer *</label>
            <select
              {...register('customerId', { required: 'Customer is required' })}
              className="w-full bg-crm-surface border border-crm-border rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-crm-primary"
            >
              <option value="">Select Customer</option>
              {customers.map(c => (
                <option key={c.id} value={c.id}>{c.companyName || c.customerName}</option>
              ))}
            </select>
            {errors.customerId && <p className="text-red-500 text-sm mt-1">{errors.customerId.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-crm-muted mb-2">Contact Person</label>
            <select
              {...register('contactId')}
              className="w-full bg-crm-surface border border-crm-border rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-crm-primary"
              disabled={!selectedCustomerId}
            >
              <option value="">Select Contact</option>
              {contacts.map(c => (
                <option key={c.id} value={c.id}>{c.firstName} {c.lastName}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-crm-muted mb-2">Deal Value ($) *</label>
            <input
              type="number"
              step="0.01"
              {...register('value', { required: 'Value is required', min: 0 })}
              className="w-full bg-crm-surface border border-crm-border rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-crm-primary"
            />
            {errors.value && <p className="text-red-500 text-sm mt-1">{errors.value.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-crm-muted mb-2">Probability (%) *</label>
            <input
              type="number"
              min="0"
              max="100"
              {...register('probability', { required: 'Probability is required', min: 0, max: 100 })}
              className="w-full bg-crm-surface border border-crm-border rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-crm-primary"
            />
            {errors.probability && <p className="text-red-500 text-sm mt-1">{errors.probability.message}</p>}
          </div>

          <div className="col-span-2 bg-crm-surface/50 rounded-lg p-4 border border-crm-border flex items-center justify-between">
            <span className="text-crm-muted font-medium">Expected Revenue:</span>
            <span className="text-xl font-bold text-crm-primary">${expectedRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
          </div>

          <div>
            <label className="block text-sm font-medium text-crm-muted mb-2">Expected Close Date</label>
            <input
              type="date"
              min={new Date().toISOString().split('T')[0]}
              {...register('closeDate')}
              className="w-full bg-crm-surface border border-crm-border rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-crm-primary"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-crm-muted mb-2">Assign To</label>
            <select
              {...register('assignedToId')}
              className="w-full bg-crm-surface border border-crm-border rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-crm-primary"
            >
              <option value="">Unassigned</option>
              {users.map(u => (
                <option key={u.id} value={u.id}>{u.firstName} {u.lastName}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex justify-end pt-4 border-t border-crm-border">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="px-6 py-2.5 rounded-lg font-medium text-crm-muted hover:text-white transition-colors mr-3"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="bg-crm-primary hover:bg-crm-primary-hover text-white px-6 py-2.5 rounded-lg font-medium transition-colors flex items-center gap-2 disabled:opacity-70"
          >
            {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
            Save Changes
          </button>
        </div>
      </form>
    </div>
  );
};
