import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../../../services/api';
import { useContacts } from '../../contact/hooks/useContacts';
import { ArrowLeft, Mail, Phone, MapPin, Globe, CheckSquare, Plus, Briefcase } from 'lucide-react';
import { Badge } from '../../../components/ui/Badge';
import { dealApi } from '../../deal/api/dealApi';
import { CRMDeal } from '../../../types/crm.types';
import { ActivityTimeline } from '../../activity/components/ActivityTimeline';

export const CustomerDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [customer, setCustomer] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'contacts' | 'deals' | 'tasks' | 'timeline' | 'notes'>('overview');
  const [customerDeals, setCustomerDeals] = useState<CRMDeal[]>([]);
  const [dealsLoading, setDealsLoading] = useState(false);

  const { data: contactsData, loading: contactsLoading } = useContacts({ customerId: Number(id) }, 0, 50);

  useEffect(() => {
    const fetchCustomer = async () => {
      try {
        const res = await api.get(`/api/customers/${id}`);
        setCustomer(res.data.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchCustomer();
  }, [id]);

  useEffect(() => {
    if (activeTab === 'deals') {
      const fetchDeals = async () => {
        setDealsLoading(true);
        try {
          const res = await dealApi.getDeals({ customerId: Number(id), size: 50 });
          setCustomerDeals(res.content);
        } catch (err) {
          console.error(err);
        } finally {
          setDealsLoading(false);
        }
      };
      fetchDeals();
    }
  }, [id, activeTab]);

  if (loading) return <div className="text-center py-12 text-crm-muted">Loading customer details...</div>;
  if (!customer) return <div className="text-center py-12 text-crm-muted">Customer not found</div>;

  return (
    <div className="max-w-6xl mx-auto space-y-6 flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate('/dashboard')}
            className="p-2 bg-crm-surface border border-crm-border rounded-lg text-crm-muted hover:text-crm-text transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-xl bg-crm-primary/20 text-crm-primary flex items-center justify-center font-bold text-2xl">
              {`${customer.companyName?.[0] || ''}${customer.companyName?.[1] || ''}`.toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-bold text-crm-text">{customer.companyName}</h1>
                <Badge variant={customer.status === 'ACTIVE' ? 'active' : 'inactive'}>{customer.status}</Badge>
              </div>
              <p className="text-sm text-crm-muted">{customer.customerCode} &bull; {customer.industry}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-crm-border">
        {['overview', 'contacts', 'deals', 'tasks', 'timeline', 'notes'].map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab as any)}
            className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${
              activeTab === tab 
                ? 'border-crm-primary text-crm-primary bg-crm-primary/5' 
                : 'border-transparent text-crm-muted hover:text-crm-text hover:bg-crm-surface/50'
            }`}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
            {tab === 'contacts' && contactsData && (
              <span className="ml-2 bg-crm-surface text-crm-text px-2 py-0.5 rounded-full text-xs">
                {contactsData.totalElements}
              </span>
            )}
            {tab === 'deals' && (
              <span className="ml-2 bg-crm-surface text-crm-text px-2 py-0.5 rounded-full text-xs">
                {customerDeals.length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-y-auto">
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="bg-crm-card border border-crm-border rounded-xl p-6 space-y-4">
              <h2 className="text-lg font-semibold text-crm-text">Company Information</h2>
              <div className="space-y-3 text-sm">
                <div className="flex items-start gap-3">
                  <Mail className="w-5 h-5 text-crm-muted" />
                  <div>
                    <p className="text-crm-muted">Email</p>
                    <p className="text-crm-text">{customer.email}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="w-5 h-5 text-crm-muted" />
                  <div>
                    <p className="text-crm-muted">Phone</p>
                    <p className="text-crm-text">{customer.phone}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Globe className="w-5 h-5 text-crm-muted" />
                  <div>
                    <p className="text-crm-muted">Website</p>
                    <p className="text-crm-text">{customer.website || '-'}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-crm-muted" />
                  <div>
                    <p className="text-crm-muted">Location</p>
                    <p className="text-crm-text">{customer.city}, {customer.country}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'contacts' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-semibold text-crm-text">Associated Contacts</h2>
              <button 
                onClick={() => navigate('/contacts/create')}
                className="inline-flex items-center gap-2 px-3 py-1.5 bg-crm-surface hover:bg-crm-border text-crm-text border border-crm-border rounded-lg text-sm font-medium transition-colors"
              >
                <Plus className="w-4 h-4" /> Add Contact
              </button>
            </div>
            
            {contactsLoading ? (
              <p className="text-crm-muted">Loading contacts...</p>
            ) : !contactsData || contactsData.content.length === 0 ? (
              <div className="bg-crm-card border border-crm-border rounded-xl p-12 text-center">
                <p className="text-crm-muted mb-4">No contacts found for this customer.</p>
                <button onClick={() => navigate('/contacts/create')} className="px-4 py-2 bg-crm-primary text-white rounded-lg">Create First Contact</button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {contactsData.content.map(c => (
                  <div key={c.id} 
                    onClick={() => navigate(`/contacts/${c.id}`)}
                    className="bg-crm-card border border-crm-border rounded-xl p-5 hover:border-crm-primary cursor-pointer transition-colors group"
                  >
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-crm-surface text-crm-text flex items-center justify-center font-bold">
                          {`${c.firstName?.[0] || ''}${c.lastName?.[0] || ''}`.toUpperCase()}
                        </div>
                        <div>
                          <p className="text-crm-text font-medium group-hover:text-crm-primary transition-colors">{`${c.firstName} ${c.lastName}`}</p>
                          <p className="text-xs text-crm-muted">{c.designation || 'No Designation'}</p>
                        </div>
                      </div>
                      {c.isPrimary && <Badge variant="purple">PRIMARY</Badge>}
                    </div>
                    <div className="space-y-1 mt-4">
                      <p className="text-xs text-crm-text flex items-center gap-2"><Mail className="w-3 h-3 text-crm-muted"/> {c.email}</p>
                      {c.phone && <p className="text-xs text-crm-text flex items-center gap-2"><Phone className="w-3 h-3 text-crm-muted"/> {c.phone}</p>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'deals' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-semibold text-crm-text">Associated Deals</h2>
            </div>
            
            {dealsLoading ? (
              <p className="text-crm-muted">Loading deals...</p>
            ) : customerDeals.length === 0 ? (
              <div className="bg-crm-card border border-crm-border rounded-xl p-12 text-center">
                <Briefcase className="w-12 h-12 text-crm-muted mx-auto mb-3 opacity-50" />
                <p className="text-crm-text font-medium">No Deals Found</p>
                <p className="text-crm-muted text-sm mt-1">This customer does not have any active or closed deals yet.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {customerDeals.map(deal => (
                  <div key={deal.id} className="bg-crm-card border border-crm-border rounded-xl p-4 hover:border-crm-primary/50 transition-colors cursor-pointer" onClick={() => navigate('/deals')}>
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h3 className="font-semibold text-crm-text truncate max-w-[200px]">{deal.title}</h3>
                        <p className="text-xs text-crm-muted">{deal.dealCode}</p>
                      </div>
                      <Badge variant={deal.status === 'ACTIVE' ? 'active' : 'inactive'}>{deal.stage}</Badge>
                    </div>
                    <div className="space-y-1 mt-4">
                      <p className="text-sm font-bold text-crm-primary">${deal.value?.toLocaleString() ?? 0}</p>
                      <p className="text-xs text-crm-muted">Probability: {deal.probability}%</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Placeholders */}
        {activeTab === 'tasks' && (
          <div className="bg-crm-card border border-crm-border rounded-xl p-12 text-center text-crm-muted">
            <CheckSquare className="w-12 h-12 mx-auto mb-3 opacity-20" />
            <h3 className="text-lg font-medium text-crm-text mb-1">Tasks</h3>
            <p>Task integration for this customer is a future placeholder.</p>
          </div>
        )}
        {activeTab === 'timeline' && (
          <div className="bg-crm-card border border-crm-border rounded-xl p-6 min-h-[400px]">
            <ActivityTimeline entityType="CUSTOMER" entityId={Number(id)} />
          </div>
        )}
        {activeTab === 'notes' && (
          <div className="bg-crm-card border border-crm-border rounded-xl p-12 text-center text-crm-muted">
            <h3 className="text-lg font-medium text-crm-text mb-1">Notes</h3>
            <p>Customer notes is a future placeholder.</p>
          </div>
        )}
      </div>
    </div>
  );
};
