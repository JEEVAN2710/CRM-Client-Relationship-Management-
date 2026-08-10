import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Building, User, Mail, Phone, Calendar, ArrowRight, Edit, ArrowLeft, Trash2 } from 'lucide-react';
import { leadApi } from '../api/leadApi';
import { Lead } from '../types';
import { useAuth } from '../../auth/hooks/useAuth';
import { ConvertLeadDialog } from '../components/ConvertLeadDialog';
import { toast } from 'react-hot-toast';
import { ActivityTimeline } from '../../activity/components/ActivityTimeline';

export const LeadDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const userRole = currentUser?.role || 'SUPPORT';
  
  const [lead, setLead] = useState<Lead | null>(null);
  const [loading, setLoading] = useState(true);
  const [isConvertModalOpen, setIsConvertModalOpen] = useState(false);
  const [isConverting, setIsConverting] = useState(false);

  useEffect(() => {
    const fetchLead = async () => {
      try {
        if (!id) return;
        const res = await leadApi.getLeadById(Number(id));
        // Handle both wrapped { data: lead } and direct lead responses
        const lead = res?.data || res;
        setLead(lead);
      } catch (error) {
        toast.error('Failed to load lead details');
        navigate('/leads');
      } finally {
        setLoading(false);
      }
    };
    fetchLead();
  }, [id, navigate]);

  const handleConvert = async (data: any) => {
    try {
      setIsConverting(true);
      const res = await leadApi.convertLead(Number(id), data);
      toast.success('Lead converted successfully!');
      setIsConvertModalOpen(false);
      // Redirect to new Customer page
      navigate(`/customers/${res.data.customerId}`);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to convert lead');
    } finally {
      setIsConverting(false);
    }
  };

  const handleStatusChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newStatus = e.target.value as Lead['status'];
    try {
      await leadApi.updateStatus(Number(id), newStatus);
      setLead(prev => prev ? { ...prev, status: newStatus } : null);
      toast.success('Status updated successfully');
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  const canEdit = !lead?.converted && (
    userRole === 'ADMIN' || 
    userRole === 'SALES_MANAGER' || 
    userRole === 'SUPPORT' || 
    (userRole === 'SALES' && lead?.assignedToId === currentUser?.id)
  );
  
  const canConvert = (userRole === 'ADMIN' || userRole === 'SALES_MANAGER') && lead?.status === 'QUALIFIED' && !lead?.converted;
  const canDelete = (userRole === 'ADMIN' || userRole === 'SALES_MANAGER') && !lead?.converted;

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this lead?')) {
      try {
        await leadApi.deleteLead(Number(id));
        toast.success('Lead deleted successfully');
        navigate('/leads');
      } catch (error: any) {
        toast.error(error.response?.data?.message || 'Failed to delete lead');
      }
    }
  };

  if (loading) return <div className="text-crm-text p-6">Loading lead...</div>;
  if (!lead) return null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/leads')} className="p-2 bg-crm-surface border border-crm-border rounded-lg text-crm-muted hover:text-crm-text transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-crm-text">{lead.companyName}</h1>
              {lead.converted && (
                <span className="px-2.5 py-1 text-[10px] uppercase font-bold rounded bg-crm-success/20 text-crm-success">
                  Converted
                </span>
              )}
            </div>
            <p className="text-crm-muted text-sm mt-1">{lead.leadCode} • Created {new Date(lead.createdAt).toLocaleDateString()}</p>
          </div>
        </div>
        
        <div className="flex gap-3">
          {canEdit && (
            <button
              onClick={() => navigate(`/leads/${lead.id}/edit`)}
              className="flex items-center gap-2 px-4 py-2 bg-crm-surface text-white border border-crm-border rounded-lg hover:bg-crm-primary/20 hover:border-crm-primary/50 transition-colors text-sm font-medium"
            >
              <Edit className="w-4 h-4" />
              Edit Lead
            </button>
          )}
          {canDelete && (
            <button
              onClick={handleDelete}
              className="flex items-center gap-2 px-4 py-2 bg-crm-surface text-crm-danger border border-crm-danger/30 rounded-lg hover:bg-crm-danger/10 hover:border-crm-danger/50 transition-colors text-sm font-medium"
            >
              <Trash2 className="w-4 h-4" />
              Delete Lead
            </button>
          )}
          {canConvert && (
            <button
              onClick={() => setIsConvertModalOpen(true)}
              className="flex items-center gap-2 px-4 py-2 bg-crm-success text-crm-text rounded-lg hover:bg-crm-success/80 transition-colors shadow-lg shadow-crm-success/20 text-sm font-medium"
            >
              Convert to Customer <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Details */}
        <div className="lg:col-span-2 space-y-6">
          <div className="crm-card p-6">
            <h3 className="text-sm font-bold text-crm-muted uppercase tracking-wider mb-6 border-b border-crm-border pb-2">Lead Information</h3>
            <div className="grid grid-cols-2 gap-y-6 gap-x-4">
              <div>
                <p className="text-xs text-crm-muted font-medium mb-1">Company Name</p>
                <div className="flex items-center gap-2 text-crm-text">
                  <Building className="w-4 h-4 text-crm-muted" />
                  {lead.companyName}
                </div>
              </div>
              <div>
                <p className="text-xs text-crm-muted font-medium mb-1">Contact Person</p>
                <div className="flex items-center gap-2 text-crm-text">
                  <User className="w-4 h-4 text-crm-muted" />
                  {lead.firstName} {lead.lastName}
                </div>
              </div>
              <div>
                <p className="text-xs text-crm-muted font-medium mb-1">Email</p>
                <div className="flex items-center gap-2 text-crm-text">
                  <Mail className="w-4 h-4 text-crm-muted" />
                  {lead.email}
                </div>
              </div>
              <div>
                <p className="text-xs text-crm-muted font-medium mb-1">Phone</p>
                <div className="flex items-center gap-2 text-crm-text">
                  <Phone className="w-4 h-4 text-crm-muted" />
                  {lead.phone}
                </div>
              </div>
              <div>
                <p className="text-xs text-crm-muted font-medium mb-1">Industry</p>
                <p className="text-crm-text">{lead.industry || '-'}</p>
              </div>
              <div>
                <p className="text-xs text-crm-muted font-medium mb-1">Website</p>
                <p className="text-crm-text">{lead.website || '-'}</p>
              </div>
              <div>
                <p className="text-xs text-crm-muted font-medium mb-1">Location</p>
                <p className="text-crm-text">
                  {[lead.city, lead.state, lead.country].filter(Boolean).join(', ') || '-'}
                </p>
              </div>
            </div>
          </div>

          <div className="crm-card p-6">
             <h3 className="text-sm font-bold text-crm-muted uppercase tracking-wider mb-4 border-b border-crm-border pb-2">Description / Notes</h3>
             <p className="text-sm text-crm-text whitespace-pre-wrap">{lead.description || 'No description provided.'}</p>
          </div>

          <div className="crm-card p-6 min-h-[400px]">
             <h3 className="text-sm font-bold text-crm-muted uppercase tracking-wider mb-4 border-b border-crm-border pb-2">Activity Timeline</h3>
             <ActivityTimeline entityType="LEAD" entityId={Number(id)} />
          </div>
        </div>

        {/* Sidebar Info */}
        <div className="space-y-6">
          <div className="crm-card p-6">
            <h3 className="text-sm font-bold text-crm-muted uppercase tracking-wider mb-4 border-b border-crm-border pb-2">Status & Assignment</h3>
            <div className="space-y-4">
              <div>
                <p className="text-xs text-crm-muted font-medium mb-1">Status</p>
                {canEdit ? (
                  <select
                    value={lead.status}
                    onChange={handleStatusChange}
                    className="w-full bg-crm-surface border border-crm-border rounded-lg text-crm-text text-sm px-3 py-2 focus:outline-none focus:border-crm-primary"
                  >
                    <option value="NEW">New</option>
                    <option value="CONTACTED">Contacted</option>
                    <option value="QUALIFIED">Qualified</option>
                    <option value="PROPOSAL_SENT">Proposal Sent</option>
                    <option value="NEGOTIATION">Negotiation</option>
                    <option value="LOST">Lost</option>
                    <option value="CONVERTED" disabled>Converted</option>
                  </select>
                ) : (
                  <div className="inline-block px-3 py-1 rounded bg-crm-surface border border-crm-border text-crm-text text-sm">
                    {lead.status}
                  </div>
                )}
              </div>
              <div>
                <p className="text-xs text-crm-muted font-medium mb-1">Rating</p>
                <div className={`inline-block px-3 py-1 rounded text-sm font-bold ${
                    lead.rating === 'HOT' ? 'bg-crm-danger/20 text-crm-danger' :
                    lead.rating === 'WARM' ? 'bg-crm-warning/20 text-crm-warning' :
                    lead.rating === 'COLD' ? 'bg-crm-primary/20 text-crm-primary' : 'bg-crm-surface text-white'
                }`}>
                  {lead.rating || '-'}
                </div>
              </div>
              <div>
                <p className="text-xs text-crm-muted font-medium mb-1">Source</p>
                <p className="text-crm-text">{lead.leadSource}</p>
              </div>
              <div>
                <p className="text-xs text-crm-muted font-medium mb-1">Estimated Value</p>
                <p className="text-crm-text font-medium text-lg">
                  {lead.estimatedValue ? `$${lead.estimatedValue.toLocaleString()}` : '-'}
                </p>
              </div>
              <div>
                <p className="text-xs text-crm-muted font-medium mb-1">Assigned To</p>
                <p className="text-crm-text flex items-center gap-2">
                  <User className="w-4 h-4 text-crm-primary" />
                  {lead.assignedToName || 'Unassigned'}
                </p>
              </div>
            </div>
          </div>

          {lead.converted && (
            <div className="crm-card p-6 border-crm-success/30 bg-crm-success/5">
              <h3 className="text-sm font-bold text-crm-success uppercase tracking-wider mb-4 border-b border-crm-success/20 pb-2">Conversion Details</h3>
              <div className="space-y-4">
                <div>
                  <p className="text-xs text-crm-success font-medium mb-1">Converted Date</p>
                  <p className="text-crm-text flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    {lead.convertedDate ? new Date(lead.convertedDate).toLocaleDateString() : '-'}
                  </p>
                </div>
                <div>
                  <button 
                    onClick={() => navigate(`/customers/${lead.convertedCustomerId}`)}
                    className="w-full py-2 bg-crm-success text-crm-text rounded-lg hover:bg-crm-success/80 transition-colors text-sm font-medium flex items-center justify-center gap-2"
                  >
                    View Customer Profile <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <ConvertLeadDialog
        isOpen={isConvertModalOpen}
        onClose={() => setIsConvertModalOpen(false)}
        onConfirm={handleConvert}
        leadName={lead.companyName}
        isSubmitting={isConverting}
      />
    </div>
  );
};

