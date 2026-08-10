import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Edit, Handshake, Calendar, User, Briefcase, Trash2 } from 'lucide-react';
import { dealApi } from '../api/dealApi';
import { CRMDeal, DealStage } from '../../../types/crm.types';
import { useAuth } from '../../auth/hooks/useAuth';
import clsx from 'clsx';
import { ActivityTimeline } from '../../activity/components/ActivityTimeline';
import toast from 'react-hot-toast';

export const DealDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const [deal, setDeal] = useState<CRMDeal | null>(null);
  const [loading, setLoading] = useState(true);
  const [showLossModal, setShowLossModal] = useState(false);
  const [lossReason, setLossReason] = useState('');

  useEffect(() => {
    const fetchDeal = async () => {
      try {
        const data = await dealApi.getDealById(Number(id));
        setDeal(data);
      } catch (error) {
        console.error('Failed to load deal', error);
        alert('Deal not found or access denied');
        navigate('/deals');
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchDeal();
  }, [id, navigate]);

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this deal?')) {
      try {
        await dealApi.deleteDeal(Number(id));
        navigate('/deals');
      } catch (error) {
        console.error('Delete failed', error);
        alert('Failed to delete deal');
      }
    }
  };

  const handleStageChange = async (newStage: DealStage) => {
    if (deal?.status === 'CLOSED' && currentUser?.role !== 'ADMIN' && currentUser?.role !== 'SALES_MANAGER') {
      toast.error('Only Admin / Manager can reopen a closed deal');
      return;
    }
    if (newStage === 'CLOSED_LOST') {
      setShowLossModal(true);
      return;
    }
    try {
      const updated = await dealApi.updateStage(Number(id), newStage);
      setDeal(updated);
      toast.success('Deal stage updated');
    } catch (error: any) {
      console.error('Stage update failed', error);
      const msg = error.response?.data?.message || 'Only Admin / Manager can reopen a closed deal';
      toast.error(msg);
    }
  };

  const handleLossReasonSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lossReason.trim()) return;

    try {
      const updated = await dealApi.updateStage(Number(id), 'CLOSED_LOST', lossReason);
      setDeal(updated);
      setShowLossModal(false);
      setLossReason('');
    } catch (error) {
      console.error('Failed to update stage to CLOSED_LOST', error);
      alert('Failed to update deal stage');
    }
  };

  if (loading) {
    return <div className="h-full flex items-center justify-center text-crm-muted">Loading deal details...</div>;
  }

  if (!deal) return null;

  const stages: DealStage[] = ['PROSPECTING', 'PROPOSAL', 'NEGOTIATION', 'CLOSED_WON', 'CLOSED_LOST'];
  const currentStageIndex = stages.indexOf(deal.stage);

  return (
    <div className="h-full flex flex-col gap-6 max-w-4xl mx-auto w-full">
      {showLossModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="crm-card w-full max-w-md p-6 relative flex flex-col gap-4 border border-crm-border shadow-2xl">
            <h3 className="text-lg font-bold text-crm-text mb-2">Deal Lost Reason</h3>
            <p className="text-sm text-crm-muted mb-4">Please provide a reason why this deal was lost. This helps improve future sales strategies.</p>
            <form onSubmit={handleLossReasonSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-crm-muted uppercase tracking-wider mb-1.5">Loss Reason *</label>
                <textarea maxLength={500}
                  required
                  rows={3}
                  value={lossReason}
                  onChange={(e) => setLossReason(e.target.value)}
                  placeholder="Competitor, Pricing, Timing..."
                  className="w-full bg-crm-surface border border-crm-border rounded-lg px-4 py-2.5 text-sm text-crm-text focus:outline-none focus:border-crm-primary transition-colors"
                />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => { setShowLossModal(false); setLossReason(''); }}
                  className="px-4 py-2 rounded-lg text-sm font-medium text-crm-muted hover:text-crm-text transition-colors border border-crm-border hover:bg-crm-surface"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg text-sm font-medium text-white bg-red-500 hover:bg-red-600 transition-colors shadow-lg shadow-red-500/20"
                >
                  Confirm Loss
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/deals')}
            className="p-2 hover:bg-crm-surface rounded-lg text-crm-muted hover:text-crm-text transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-crm-text">{deal.title}</h1>
              <span className={clsx(
                "px-2.5 py-0.5 rounded text-xs font-bold",
                deal.status === 'ACTIVE' ? "bg-blue-500/10 text-blue-400" : "bg-crm-border text-crm-text"
              )}>
                {deal.status}
              </span>
            </div>
            <p className="text-crm-muted text-sm mt-1">{deal.dealCode} • Created {new Date(deal.createdAt).toLocaleDateString()}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate(`/deals/${id}/edit`)}
            className="bg-crm-surface hover:bg-crm-border text-crm-text px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2"
          >
            <Edit className="w-4 h-4" />
            Edit Deal
          </button>
          {(currentUser?.role === 'ADMIN' || currentUser?.role === 'SALES_MANAGER') && (
            <button
              onClick={handleDelete}
              className="bg-red-500/10 hover:bg-red-500/20 text-red-500 px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2"
            >
              <Trash2 className="w-4 h-4" />
              Delete
            </button>
          )}
        </div>
      </div>

      <div className="bg-crm-card border border-crm-border rounded-xl p-6 mb-2">
        <h3 className="text-sm font-medium text-crm-muted mb-4">Pipeline Stage</h3>
        <div className="flex items-center justify-between relative">
          <div className="absolute left-0 right-0 top-1/2 h-1 bg-crm-surface -z-10 -translate-y-1/2"></div>
          {stages.map((stage, index) => {
            const isCompleted = index <= currentStageIndex;
            const isCurrent = index === currentStageIndex;
            const isLost = stage === 'CLOSED_LOST';
            
            return (
              <button
                key={stage}
                onClick={() => handleStageChange(stage)}
                className="flex flex-col items-center gap-2 w-1/5 cursor-pointer hover:opacity-80"
              >
                <div className={clsx(
                  "w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-4 border-crm-card transition-colors",
                  isCurrent && !isLost ? "bg-crm-primary text-white" : "",
                  isCurrent && isLost ? "bg-red-500 text-crm-text" : "",
                  isCompleted && !isCurrent ? "bg-green-500 text-crm-text" : "",
                  !isCompleted ? "bg-crm-surface text-crm-muted" : ""
                )}>
                  {index + 1}
                </div>
                <span className={clsx(
                  "text-xs font-semibold",
                  isCurrent ? "text-crm-text" : "text-crm-muted"
                )}>
                  {stage.replace('_', ' ')}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="col-span-2 space-y-6">
          <div className="bg-crm-card border border-crm-border rounded-xl p-6">
            <h3 className="text-lg font-bold text-crm-text mb-4">Deal Information</h3>
            <div className="space-y-4">
              <div>
                <span className="text-crm-muted text-sm block mb-1">Description</span>
                <p className="text-crm-text text-sm whitespace-pre-wrap">{deal.description || 'No description provided.'}</p>
              </div>
            </div>
          </div>

          <div className="bg-crm-card border border-crm-border rounded-xl p-6 min-h-[400px]">
            <h3 className="text-lg font-bold text-crm-text mb-4">Activity Timeline</h3>
            <ActivityTimeline entityType="DEAL" entityId={Number(id)} />
          </div>
        </div>

        <div className="col-span-1 space-y-6">
          <div className="bg-crm-card border border-crm-border rounded-xl p-6">
            <h3 className="text-sm font-bold text-crm-text mb-4 uppercase tracking-wider">Value & Probability</h3>
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-500">
                  <Handshake className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs text-crm-muted">Total Value</p>
                  <p className="text-lg font-bold text-crm-text">${deal.value.toLocaleString()}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-purple-500/10 flex items-center justify-center text-purple-500">
                  <div className="font-bold">{deal.probability}%</div>
                </div>
                <div>
                  <p className="text-xs text-crm-muted">Expected Revenue</p>
                  <p className="text-lg font-bold text-crm-text">${deal.expectedRevenue.toLocaleString()}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-amber-500/10 flex items-center justify-center text-amber-500">
                  <Calendar className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs text-crm-muted">Expected Close Date</p>
                  <p className="text-crm-text font-medium">{deal.closeDate || 'TBD'}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-crm-card border border-crm-border rounded-xl p-6">
            <h3 className="text-sm font-bold text-crm-text mb-4 uppercase tracking-wider">Related Entities</h3>
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-crm-surface flex items-center justify-center text-crm-muted">
                  <Briefcase className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs text-crm-muted">Customer</p>
                  <p className="text-crm-text text-sm">{deal.customerName}</p>
                </div>
              </div>
              {deal.contactName && (
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-crm-surface flex items-center justify-center text-crm-muted">
                    <User className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs text-crm-muted">Contact Person</p>
                    <p className="text-crm-text text-sm">{deal.contactName}</p>
                  </div>
                </div>
              )}
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-crm-surface flex items-center justify-center text-crm-muted">
                  <User className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs text-crm-muted">Assigned To</p>
                  <p className="text-crm-text text-sm">{deal.assignedToName || 'Unassigned'}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

