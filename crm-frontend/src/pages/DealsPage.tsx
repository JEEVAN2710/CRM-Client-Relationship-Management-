import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Handshake } from 'lucide-react';
import { CRMDeal, DealStage } from '../types/crm.types';
import { dealApi } from '../features/deal/api/dealApi';
import clsx from 'clsx';
import { useAuth } from '../features/auth/hooks/useAuth';
import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd';
import toast from 'react-hot-toast';

export const DealsPage: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser: user } = useAuth();
  const [deals, setDeals] = useState<CRMDeal[]>([]);
  const [loading, setLoading] = useState(true);
  const [lossReasonModalDealId, setLossReasonModalDealId] = useState<number | null>(null);
  const [lossReason, setLossReason] = useState('');

  const fetchDeals = async () => {
    try {
      const res = await dealApi.getDeals({ size: 100 });
      setDeals(res.content);
    } catch (error) {
      console.error('Failed to load deals', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDeals();
  }, []);

  const handleStageChange = async (dealId: number, newStage: DealStage) => {
    const targetDeal = deals.find(d => d.id === dealId);
    if (targetDeal?.status === 'CLOSED' && user?.role !== 'ADMIN' && user?.role !== 'MANAGER') {
      toast.error('Only Admin / Manager can reopen a closed deal');
      return;
    }

    // If moving to CLOSED_LOST via dropdown, show the same modal as drag-and-drop
    if (newStage === 'CLOSED_LOST') {
      setLossReasonModalDealId(dealId);
      return;
    }
    try {
      await dealApi.updateStage(dealId, newStage);
      toast.success('Deal stage updated');
      fetchDeals();
    } catch (error: any) {
      console.error('Failed to update stage', error);
      const msg = error.response?.data?.message || 'Only Admin / Manager can reopen a closed deal';
      toast.error(msg);
      fetchDeals();
    }
  };

  const onDragEnd = async (result: DropResult) => {

    const { destination, source, draggableId } = result;

    if (!destination) return;

    if (destination.droppableId === source.droppableId && destination.index === source.index) {
      return;
    }

    const newStage = destination.droppableId as DealStage;
    const dealId = Number(draggableId);
    const targetDeal = deals.find(d => d.id === dealId);

    if (targetDeal?.status === 'CLOSED' && user?.role !== 'ADMIN' && user?.role !== 'MANAGER') {
      toast.error('Only Admin / Manager can reopen a closed deal');
      return;
    }
    
    // Optimistic update
    const previousDeals = [...deals];

    if (newStage === 'CLOSED_LOST') {
      setLossReasonModalDealId(dealId);
      return;
    }

    setDeals(deals.map(d => d.id === dealId ? { ...d, stage: newStage } : d));

    try {
      await dealApi.updateStage(dealId, newStage);
      toast.success('Deal stage updated');
    } catch (error: any) {
      console.error('Failed to update stage via drag', error);
      const msg = error.response?.data?.message || 'Only Admin / Manager can reopen a closed deal';
      toast.error(msg);
      setDeals(previousDeals);
    }
  };

  const handleLossReasonSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lossReasonModalDealId || !lossReason.trim()) return;

    const previousDeals = [...deals];
    setDeals(deals.map(d => d.id === lossReasonModalDealId ? { ...d, stage: 'CLOSED_LOST' } : d));

    try {
      await dealApi.updateStage(lossReasonModalDealId, 'CLOSED_LOST', lossReason);
      setLossReasonModalDealId(null);
      setLossReason('');
      fetchDeals();
    } catch (error) {
      console.error('Failed to update stage to CLOSED_LOST', error);
      alert('Failed to update deal stage');
      setDeals(previousDeals);
    }
  };

  const handleLossReasonCancel = () => {
    setLossReasonModalDealId(null);
    setLossReason('');
    // Refresh to reset the dropdown back to the actual stage
    fetchDeals();
  };

  const stages: { id: DealStage; label: string; color: string }[] = [
    { id: 'PROSPECTING', label: 'Prospecting', color: 'border-slate-500' },
    { id: 'PROPOSAL', label: 'Proposal', color: 'border-blue-500' },
    { id: 'NEGOTIATION', label: 'Negotiation', color: 'border-amber-500' },
    { id: 'CLOSED_WON', label: 'Closed Won', color: 'border-emerald-500' },
    { id: 'CLOSED_LOST', label: 'Closed Lost', color: 'border-red-500' },
  ];

  const totalValue = deals.reduce((sum, deal) => sum + (deal.value || 0), 0);

  return (
    <div className="h-full flex flex-col gap-6 relative">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white mb-1">Deals Pipeline</h1>
          <p className="text-crm-muted text-sm">
            Total Pipeline Value:{' '}
            <span className="font-bold text-white">
              {loading ? '…' : `$${totalValue.toLocaleString(undefined, { minimumFractionDigits: 2 })}`}
            </span>
          </p>
        </div>
        {user?.role !== 'SUPPORT' && (
          <button
            onClick={() => navigate('/deals/new')}
            className="bg-crm-primary hover:bg-crm-primary-hover text-white flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors"
          >
            <Plus className="w-4 h-4" />
            New Deal
          </button>
        )}
      </div>

      {lossReasonModalDealId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="crm-card w-full max-w-md p-6 relative flex flex-col gap-4 border border-crm-border shadow-2xl">
            <h3 className="text-lg font-bold text-white mb-2">Deal Lost Reason</h3>
            <p className="text-sm text-crm-muted mb-4">Please provide a reason why this deal was lost. This helps improve future sales strategies.</p>
            <form onSubmit={handleLossReasonSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-crm-muted uppercase tracking-wider mb-1.5">Loss Reason *</label>
                <textarea
                  required
                  rows={3}
                  value={lossReason}
                  onChange={(e) => setLossReason(e.target.value)}
                  placeholder="Competitor, Pricing, Timing..."
                  className="w-full bg-crm-surface border border-crm-border rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-crm-primary transition-colors"
                />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleLossReasonCancel}
                  className="px-4 py-2 rounded-lg text-sm font-medium text-crm-muted hover:text-white transition-colors border border-crm-border hover:bg-crm-surface"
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

      {/* Kanban Board */}
      <DragDropContext onDragEnd={onDragEnd}>
        <div className="flex-1 flex gap-4 overflow-x-auto custom-scrollbar pb-4">
        {stages.map(stage => {
          const stageDeals = deals.filter(d => d.stage === stage.id);
          const stageValue = stageDeals.reduce((sum, d) => sum + (d.value || 0), 0);

          return (
            <div
              key={stage.id}
              className="w-[300px] flex-shrink-0 flex flex-col bg-crm-surface/50 rounded-xl overflow-hidden border border-crm-border"
            >
              {/* Column Header */}
              <div
                className={clsx(
                  'p-3 bg-crm-card border-t-4 border-b border-b-crm-border flex items-center justify-between',
                  stage.color,
                )}
              >
                <div>
                  <h3 className="font-bold text-white">{stage.label}</h3>
                  <p className="text-xs text-crm-muted">
                    {loading ? '…' : `$${stageValue.toLocaleString()} • ${stageDeals.length} deals`}
                  </p>
                </div>
              </div>

              {/* Column Body */}
              <Droppable droppableId={stage.id}>
                {(provided, snapshot) => (
                  <div
                    className={clsx(
                      "flex-1 p-3 space-y-3 overflow-y-auto custom-scrollbar min-h-[200px] transition-colors rounded-b-xl",
                      snapshot.isDraggingOver ? "bg-crm-surface" : ""
                    )}
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                  >
                    {loading ? (
                      <div className="space-y-3">
                        {[...Array(2)].map((_, i) => (
                          <div key={i} className="bg-crm-card p-4 rounded-lg border border-crm-border animate-pulse">
                            <div className="h-4 bg-crm-border rounded w-3/4 mb-3" />
                            <div className="h-3 bg-crm-border rounded w-1/2 mb-4" />
                            <div className="h-5 bg-crm-border rounded w-1/3" />
                          </div>
                        ))}
                      </div>
                    ) : stageDeals.length === 0 ? (
                      <div className="flex flex-col items-center justify-center h-full py-8 gap-2 text-crm-border">
                        <Handshake className="w-8 h-8 opacity-40" />
                        <p className="text-xs text-crm-muted text-center">No deals</p>
                      </div>
                    ) : (
                      stageDeals.map((deal, index) => (
                        <Draggable key={deal.id} draggableId={deal.id.toString()} index={index} isDragDisabled={false}>
                          {(provided, snapshot) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              onClick={() => navigate(`/deals/${deal.id}`)}
                              className={clsx(
                                "bg-crm-card p-4 rounded-lg border hover:border-crm-primary/50 cursor-pointer transition-colors group",
                                snapshot.isDragging ? "border-crm-primary shadow-lg shadow-crm-primary/20 z-50" : "border-crm-border"
                              )}
                            >
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-bold text-white text-sm group-hover:text-crm-primary transition-colors">
                          {deal.title}
                        </h4>
                      </div>
                      <div className="text-sm font-medium text-white mb-2">
                        ${(deal.value || 0).toLocaleString()}
                      </div>
                      <div className="text-xs text-crm-muted mb-3">
                        {deal.customerName}
                      </div>

                      <div className="flex items-center justify-between mt-3 pt-3 border-t border-crm-border">
                        <div className="text-xs text-crm-muted">
                          {deal.probability}% Prob.
                        </div>
                        
                        <div onClick={(e) => e.stopPropagation()}>
                          <select
                            value={deal.stage}
                            onChange={(e) => handleStageChange(deal.id, e.target.value as DealStage)}
                            className="bg-crm-surface text-xs text-white border border-crm-border rounded px-2 py-1 focus:outline-none focus:border-crm-primary"
                          >
                            {stages.map(s => (
                              <option key={s.id} value={s.id}>{s.label}</option>
                            ))}
                          </select>
                        </div>
                      </div>
                            </div>
                          )}
                        </Draggable>
                      ))
                    )}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </div>
          );
        })}
        </div>
      </DragDropContext>
    </div>
  );
};
