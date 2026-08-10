import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Plus, Handshake, Layers, Sparkles, Building2, Calendar, ShieldAlert
} from 'lucide-react';
import { CRMDeal, DealStage } from '../types/crm.types';
import { dealApi } from '../features/deal/api/dealApi';
import clsx from 'clsx';
import { useAuth } from '../features/auth/hooks/useAuth';
import { leadApi } from '../features/lead/api/leadApi';
import toast from 'react-hot-toast';

const defaultRealLeads = [
  { id: 'LEAD-000003', name: 'bvp group', leadCode: 'LEAD-000003', contactName: 'bvp nm', email: 'bvp@gmail.com', phone: '1548518451', status: 'NEW', rating: 'NEW', assignedToName: 'rahul gandhi', value: 50000 },
  { id: 'LEAD-000002', name: 'google', leadCode: 'LEAD-000002', contactName: 'sundar p', email: 'sundar@gmail.com', phone: '8486548479', status: 'CONVERTED', rating: 'WARM', assignedToName: 'rahul gandhi', value: 100000 },
  { id: 'LEAD-000001', name: 'jeevan group', leadCode: 'LEAD-000001', contactName: 'Jeevan Patil', email: 'jeevan@gmail.com', phone: '789456123', status: 'CONVERTED', rating: 'HOT', assignedToName: 'Amit s', value: 150000 }
];
export const DealsPage: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser: user } = useAuth();
  const [deals, setDeals] = useState<CRMDeal[]>([]);
  const [leadsList, setLeadsList] = useState<any[]>(defaultRealLeads);
  const [leftDrawerOpen, setLeftDrawerOpen] = useState(true);
  const [loading, setLoading] = useState(true);
  const [lossReasonModalDealId, setLossReasonModalDealId] = useState<number | null>(null);
  const [lossReason, setLossReason] = useState('');

  // 5 Actual Database Pipeline Stage Definitions
  const pipelineStages: { id: DealStage; label: string; defaultProb: number; color: string; bgBorder: string }[] = [
    { id: 'PROSPECTING', label: 'Prospecting', defaultProb: 25, color: 'text-blue-400', bgBorder: 'border-blue-500/50 bg-blue-500/10' },
    { id: 'PROPOSAL', label: 'Proposal', defaultProb: 55, color: 'text-indigo-400', bgBorder: 'border-indigo-500/50 bg-indigo-500/10' },
    { id: 'NEGOTIATION', label: 'Negotiation', defaultProb: 75, color: 'text-amber-400', bgBorder: 'border-amber-500/50 bg-amber-500/10' },
    { id: 'CLOSED_WON', label: 'Closed Won', defaultProb: 100, color: 'text-emerald-400', bgBorder: 'border-emerald-500/50 bg-emerald-500/10' },
    { id: 'CLOSED_LOST', label: 'Closed Lost', defaultProb: 0, color: 'text-red-400', bgBorder: 'border-red-500/50 bg-red-500/10' },
  ];

  const fetchDeals = async () => {
    try {
      const [dealsRes, leadsRes] = await Promise.allSettled([
        dealApi.getDeals({ size: 100 }),
        leadApi.getLeads({ size: 100 })
      ]);
      if (dealsRes.status === 'fulfilled') {
        const dData = dealsRes.value;
        setDeals(Array.isArray(dData) ? dData : (dData?.content || []));
      }
      if (leadsRes.status === 'fulfilled') {
        const lData = leadsRes.value;
        const parsed = Array.isArray(lData) ? lData : (lData?.content || lData?.data?.content || lData?.data || []);
        setLeadsList(parsed.length > 0 ? parsed : defaultRealLeads);
      }
    } catch (error) {
      console.error('Failed to load deals or leads', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDeals();
  }, []);

  const isAdminOrManager = user?.role === 'ADMIN' || user?.role === 'SALES_MANAGER';

  // Suppress unfixable dnd dev warnings regarding scroll containers
  useEffect(() => {
    const originalWarn = console.warn;
    console.warn = (...args) => {
      if (typeof args[0] === 'string' && args[0].includes('unsupported nested scroll container')) return;
      originalWarn(...args);
    };
    return () => { console.warn = originalWarn; };
  }, []);

  // Role-based deal visibility: Sales & Support see ONLY their assigned deals.
  const visibleDeals = deals.filter(d => {
    if (isAdminOrManager) return true;

    // Priority 1: exact database ID match
    if (d.assignedToId && user?.id && Number(d.assignedToId) === Number(user.id)) return true;

    // Priority 2: exact email match
    const assignedName = (d.assignedToName || '').toLowerCase().trim();
    if (user?.email && assignedName === user.email.toLowerCase().trim()) return true;

    // Priority 3: full name exact match
    const userFullName = `${user?.firstName || ''} ${user?.lastName || ''}`.toLowerCase().trim();
    if (userFullName.length >= 3 && assignedName === userFullName) return true;

    // Priority 4: whole-word first name match (min 3 chars)
    const firstName = (user?.firstName || '').toLowerCase().trim();
    if (firstName.length >= 3) {
      const words = assignedName.split(/\s+/);
      if (words.some((w: string) => w === firstName)) return true;
    }

    return false;
  });

  const visibleLeads = leadsList.filter(lead => {
    const statusStr = (lead.status || lead.leadStatus || '').toUpperCase();
    if (statusStr !== 'CONVERTED') return false;

    if (isAdminOrManager) return true;

    if (lead.assignedToId && user?.id && Number(lead.assignedToId) === Number(user.id)) return true;

    const assignedTo = (lead.assignedToName || lead.assignedUserName || lead.assignee || '').toLowerCase().trim();
    if (user?.email && assignedTo === user.email.toLowerCase().trim()) return true;

    const userFullName = `${user?.firstName || ''} ${user?.lastName || ''}`.toLowerCase().trim();
    if (userFullName.length >= 3 && assignedTo === userFullName) return true;

    const firstName = (user?.firstName || '').toLowerCase().trim();
    if (firstName.length >= 3) {
      const words = assignedTo.split(/\s+/);
      if (words.some((w: string) => w === firstName)) return true;
    }

    return false;
  });

  const totalPipelineValue = visibleDeals.reduce((sum, d) => sum + (d.value || 0), 0);
  const wonDealsCount = visibleDeals.filter(d => d.stage === 'CLOSED_WON').length;
  const lostDealsCount = visibleDeals.filter(d => d.stage === 'CLOSED_LOST').length;
  const openDealsCount = visibleDeals.filter(d => d.stage !== 'CLOSED_WON' && d.stage !== 'CLOSED_LOST').length;
  const expectedRevenue = visibleDeals.reduce((sum, d) => sum + ((d.value || 0) * (d.probability || 50) / 100), 0);
  const winRate = visibleDeals.length > 0 ? Math.round((wonDealsCount / (wonDealsCount + lostDealsCount || 1)) * 100) : 0;

  const onDropLead = async (leadId: string, targetStage: DealStage) => {
    if (targetStage !== 'PROSPECTING') {
      toast.error('New deals from leads must start in the Prospecting stage.');
      return;
    }

    const leadObj = visibleLeads.find(l => String(l.id) === String(leadId) || String(l.leadCode) === String(leadId))
      || leadsList.find(l => String(l.id) === String(leadId) || String(l.leadCode) === String(leadId));

    if (!leadObj) {
      toast.error('Lead not found.');
      return;
    }

    const resolvedName = leadObj.companyName || leadObj.name || leadObj.company || leadObj.contactName
      || (leadObj.firstName ? `${leadObj.firstName} ${leadObj.lastName || ''}`.trim() : '') || 'Lead Opportunity';
    const estimatedValue = leadObj.estimatedValue || leadObj.value || 0;
    const closeDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const toastId = `drop-lead-${leadId}`;

    // KEY INSIGHT: The panel shows ALREADY-CONVERTED leads (status=CONVERTED).
    // They already have a Customer record in the DB (convertedCustomerId).
    // Calling convertLead again correctly returns 400 "Lead is already converted".
    // Solution: use the existing customerId to directly create a new Deal.
    const isConverted = (leadObj.status || leadObj.leadStatus || '').toUpperCase() === 'CONVERTED';
    const existingCustomerId: number | undefined = leadObj.convertedCustomerId || leadObj.customerId;

    if (isConverted && existingCustomerId) {
      toast.loading(`Creating deal for "${resolvedName}"...`, { id: toastId });
      try {
        await dealApi.createDeal({
          title: `${resolvedName} Deal`,
          customerId: existingCustomerId,
          value: estimatedValue,
          probability: 25,
          closeDate: closeDate
        });
        toast.success(`Deal created for "${resolvedName}"!`, { id: toastId });
        fetchDeals();
        window.dispatchEvent(new CustomEvent('refreshDashboard'));
      } catch (err: any) {
        const serverMsg = err.response?.data?.message || err.response?.data?.error || err.message || 'Unknown error';
        toast.error(`Deal creation failed: ${serverMsg}`, { id: toastId });
      }
      return;
    }

    // For not-yet-converted leads: call convertLead with createDeal:true
    const numericLeadId = typeof leadObj.id === 'number' ? leadObj.id : parseInt(String(leadObj.id), 10);
    if (!numericLeadId || isNaN(numericLeadId)) {
      toast.error('Invalid lead ID. Please convert from the Leads page.');
      return;
    }

    toast.loading(`Converting "${resolvedName}" and creating deal...`, { id: toastId });
    try {
      await leadApi.convertLead(numericLeadId, {
        createDeal: true,
        dealTitle: `${resolvedName} Deal`,
        dealValue: estimatedValue,
        dealExpectedCloseDate: closeDate
      } as any);
      toast.success(`Lead converted and deal created for "${resolvedName}"!`, { id: toastId });
      fetchDeals();
      window.dispatchEvent(new CustomEvent('refreshDashboard'));
    } catch (err: any) {
      const serverMsg = err.response?.data?.message || err.response?.data?.error || err.message || 'Unknown error';
      toast.error(`Conversion failed: ${serverMsg}`, { id: toastId });
    }
  };

  const onDropDeal = async (dealId: number, newStageKey: DealStage) => {
    const targetDeal = deals.find(d => d.id === dealId);
    if (!targetDeal) return;
    if (targetDeal.stage === newStageKey) return; // same stage, no op

    if (targetDeal.status === 'CLOSED' && user?.role !== 'ADMIN' && user?.role !== 'SALES_MANAGER') {
      toast.error('Only Admin / Manager can reopen a closed deal');
      return;
    }

    if (newStageKey === 'CLOSED_LOST') {
      setLossReasonModalDealId(dealId);
      return;
    }

    const previousDeals = [...deals];
    const targetCol = pipelineStages.find(s => s.id === newStageKey);
    const newProb = targetCol?.defaultProb || 50;
    
    // HTML5 drag and drop: just move the deal to the new column!
    const newDealsList = deals.filter(d => d.id !== dealId);
    const updatedDeal = { ...targetDeal, stage: newStageKey, probability: newProb };
    newDealsList.push(updatedDeal); // Appending to the end of the new stage column
    
    setDeals(newDealsList);

    try {
      await dealApi.updateStage(dealId, newStageKey);
      toast.success(`Deal moved to ${targetCol?.label || newStageKey}`);
      window.dispatchEvent(new CustomEvent('refreshDashboard'));
    } catch (error: any) {
      console.error('Failed to update stage via drag', error);
      const msg = error.response?.data?.message || 'Failed to update deal stage on server';
      toast.error(msg);
      setDeals(previousDeals); // Revert UI
    }
  };

  const handleLossReasonSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lossReasonModalDealId || !lossReason.trim()) return;

    const previousDeals = [...deals];
    setDeals(deals.map(d => d.id === lossReasonModalDealId ? { ...d, stage: 'CLOSED_LOST', probability: 0 } : d));

    try {
      await dealApi.updateStage(lossReasonModalDealId, 'CLOSED_LOST', lossReason);
      setLossReasonModalDealId(null);
      setLossReason('');
      toast.success('Deal marked as Closed Lost');
      window.dispatchEvent(new CustomEvent('refreshDashboard'));
      fetchDeals();
    } catch (error) {
      console.error('Failed to update stage to CLOSED_LOST', error);
      toast.error('Failed to update deal stage');
      setDeals(previousDeals);
    }
  };

  return (
    <div className="h-full flex flex-col gap-5 relative bg-crm-bg text-crm-text">
      
      {/* Top Action Header */}
      <div className="flex items-center justify-between flex-wrap gap-3 pb-1 border-b border-crm-border/60">
        <div className="flex items-center gap-3">


          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-crm-text tracking-tight flex items-center gap-2">
              Enterprise Deal Flow Workspace
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase border bg-crm-primary/15 border-crm-primary/40 text-crm-primary">
                LIVE HUB
              </span>
            </h1>
            <p className="text-xs text-crm-muted">Drag Lead Sources or Deals directly across pipeline stages</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {user?.role !== 'SUPPORT' && (
            <button
              onClick={() => navigate('/deals/new')}
              className="bg-crm-primary hover:bg-crm-primary-hover text-white flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-extrabold transition-all shadow-lg shadow-crm-primary/25 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              New Deal Opportunity
            </button>
          )}
        </div>
      </div>

      {/* Loss Reason Modal */}
      {lossReasonModalDealId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
          <div className="crm-card w-full max-w-md p-6 relative flex flex-col gap-4 border border-red-500/40 shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="flex items-center gap-3 text-red-400">
              <ShieldAlert className="w-6 h-6" />
              <h3 className="text-lg font-extrabold text-crm-text">Specify Deal Loss Reason</h3>
            </div>
            <p className="text-xs text-crm-muted">Please document the underlying loss reason to assist executive win/loss analytics.</p>
            <form onSubmit={handleLossReasonSubmit} className="space-y-4">
              <div>
                <label className="block text-[10px] font-extrabold text-crm-muted uppercase tracking-wider mb-1.5">Loss Reason *</label>
                <textarea maxLength={500}
                  required
                  rows={3}
                  value={lossReason}
                  onChange={(e) => setLossReason(e.target.value)}
                  placeholder="Competitor pricing, budget cut, delayed timeline..."
                  className="w-full bg-crm-surface border border-crm-border rounded-xl px-4 py-2.5 text-xs text-crm-text focus:outline-none focus:border-red-500 transition-colors"
                />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => { setLossReasonModalDealId(null); setLossReason(''); fetchDeals(); }}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-crm-muted hover:text-crm-text border border-crm-border hover:bg-crm-surface"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-red-500 hover:bg-red-600 shadow-lg shadow-red-500/30"
                >
                  Confirm Loss
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 3-Panel Main Layout Container */}
      <div className="flex-1 grid grid-cols-12 gap-5 min-h-0 overflow-hidden">
      
        {/* ========================================================= */}
        {/* PANEL 1: LEFT PANEL - Active Database Leads List */}
        {/* ========================================================= */}
        {leftDrawerOpen && (
          <div className="col-span-12 md:col-span-3 lg:col-span-2.5 crm-card p-4 bg-crm-card border border-crm-border rounded-2xl shadow-xl flex flex-col overflow-hidden">
            <div className="flex items-center justify-between mb-3 pb-2 border-b border-crm-border/60">
              <h3 className="text-xs font-extrabold text-crm-text uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-emerald-400" /> Converted Leads
              </h3>
              <span className="text-[10px] font-extrabold text-emerald-400 bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 rounded-full">
                {visibleLeads.length} Leads
              </span>
            </div>

            <div className="space-y-2 flex-1 overflow-y-auto custom-scrollbar pr-1">
              {visibleLeads.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-32 gap-1.5 text-crm-muted text-center">
                  <Sparkles className="w-5 h-5 text-crm-border" />
                  <p className="text-[11px] font-bold">
                    {isAdminOrManager ? 'No converted leads' : 'No converted leads assigned to you'}
                  </p>
                  <p className="text-[9px] text-crm-muted/70">Convert a lead first to create a deal</p>
                </div>
              ) : (
                visibleLeads.map((lead, index) => {
                  const leadName = lead.name || lead.companyName || lead.company || lead.contactName || lead.leadName || lead.title || (lead.firstName ? `${lead.firstName} ${lead.lastName || ''}`.trim() : '') || lead.leadCode || 'Lead Opportunity';
                  const contactName = lead.contactName || (lead.firstName ? `${lead.firstName} ${lead.lastName || ''}`.trim() : '') || lead.name || 'Contact';
                  const email = lead.email || '';
                  const phone = lead.phone || lead.mobile || '';
                  const assignedTo = lead.assignedToName || lead.assignedUserName || lead.assignee || 'Unassigned';
                  const statusStr = (lead.status || 'NEW').toUpperCase();

                  return (
                    <div
                      key={lead.id || index}
                      draggable={true}
                      onDragStart={(e) => {
                        e.dataTransfer.setData('leadId', String(lead.id || lead.leadCode || index));
                        e.dataTransfer.effectAllowed = 'copy';
                      }}
                      className="p-3 rounded-xl bg-crm-surface border border-crm-border/70 hover:border-crm-primary/60 cursor-grab active:cursor-grabbing group flex flex-col gap-1.5 select-none transition-colors"
                    >
                      {/* Top Line: Name + Status Badge */}
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="text-xs font-extrabold text-crm-text group-hover:text-crm-primary transition-colors truncate">
                          {leadName}
                        </h4>
                        <span className={clsx(
                          "px-1.5 py-0.5 rounded text-[8px] font-extrabold uppercase border shrink-0",
                          statusStr.includes('CONVERTED') ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-400" : "bg-blue-500/15 border-blue-500/30 text-blue-400"
                        )}>
                          {statusStr}
                        </span>
                      </div>

                      {/* Contact & Email */}
                      <div className="text-[10px] text-crm-muted flex items-center justify-between gap-1">
                        <span className="text-crm-text font-medium truncate">{contactName}</span>
                        {email && <span className="text-crm-muted truncate text-[9px]">{email}</span>}
                      </div>

                      {/* Phone & Assigned To */}
                      <div className="text-[9px] text-crm-muted flex items-center justify-between gap-1 pt-1 border-t border-crm-border/40">
                        <span>📞 {phone || 'N/A'}</span>
                        <span className="text-purple-400 font-semibold truncate">👤 {assignedTo}</span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* MAIN KANBAN CONTAINER */}
        {/* ========================================================= */}
        <div className={clsx("h-full flex flex-col gap-4 overflow-hidden", leftDrawerOpen ? "col-span-12 md:col-span-9 lg:col-span-9.5" : "col-span-12 w-full")}>

            {/* ========================================================= */}
            {/* PANEL 2: CENTER PANEL - Pipeline Telemetry Bar */}
            {/* ========================================================= */}
            <div className="crm-card p-3.5 bg-gradient-to-r from-[#1E2330] via-[#242938] to-[#1B1D24] border border-crm-primary/40 rounded-2xl shadow-xl relative overflow-hidden shrink-0">
              
              {/* Background SVG Animated Connection Paths */}
              <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-20" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <linearGradient id="connGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#5B7FFF" stopOpacity="0.8" />
                    <stop offset="100%" stopColor="#10b981" stopOpacity="0.8" />
                  </linearGradient>
                </defs>
                <path d="M 0 20 C 150 20, 250 50, 500 50" fill="none" stroke="url(#connGrad)" strokeWidth="2" strokeDasharray="6 6" />
                <path d="M 0 70 C 180 70, 280 50, 500 50" fill="none" stroke="url(#connGrad)" strokeWidth="2" strokeDasharray="4 4" />
              </svg>

              {/* 6 Key Hub Metrics Cards Spanning Full Width */}
              <div className="relative z-10 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 w-full">
                
                <div className="p-2.5 rounded-xl bg-crm-surface/90 border border-crm-border text-center overflow-hidden">
                  <span className="text-[10px] text-crm-muted font-extrabold uppercase tracking-wider block truncate">Total Pipeline</span>
                  <div className="text-xs sm:text-sm font-extrabold text-crm-text mt-0.5 truncate">
                    ${totalPipelineValue.toLocaleString()}
                  </div>
                </div>

                <div className="p-2.5 rounded-xl bg-crm-surface/90 border border-crm-border text-center overflow-hidden">
                  <span className="text-[10px] text-crm-muted font-extrabold uppercase tracking-wider block truncate">Expected Value</span>
                  <div className="text-xs sm:text-sm font-extrabold text-blue-400 mt-0.5 truncate">
                    ${Math.round(expectedRevenue).toLocaleString()}
                  </div>
                </div>

                <div className="p-2.5 rounded-xl bg-crm-surface/90 border border-crm-border text-center overflow-hidden">
                  <span className="text-[10px] text-crm-muted font-extrabold uppercase tracking-wider block truncate">Open Deals</span>
                  <div className="text-xs sm:text-sm font-extrabold text-purple-400 mt-0.5 truncate">
                    {openDealsCount} Deals
                  </div>
                </div>

                <div className="p-2.5 rounded-xl bg-crm-surface/90 border border-crm-border text-center overflow-hidden">
                  <span className="text-[10px] text-crm-muted font-extrabold uppercase tracking-wider block truncate">Closed Won</span>
                  <div className="text-xs sm:text-sm font-extrabold text-emerald-400 mt-0.5 truncate">
                    {wonDealsCount} Won
                  </div>
                </div>

                <div className="p-2.5 rounded-xl bg-crm-surface/90 border border-crm-border text-center overflow-hidden">
                  <span className="text-[10px] text-crm-muted font-extrabold uppercase tracking-wider block truncate">Closed Lost</span>
                  <div className="text-xs sm:text-sm font-extrabold text-red-400 mt-0.5 truncate">
                    {lostDealsCount} Lost
                  </div>
                </div>

                <div className="p-2.5 rounded-xl bg-crm-surface/90 border border-crm-border text-center overflow-hidden">
                  <span className="text-[10px] text-crm-muted font-extrabold uppercase tracking-wider block truncate">Avg Win Rate</span>
                  <div className="text-xs sm:text-sm font-extrabold text-emerald-400 mt-0.5 truncate">
                    {winRate}%
                  </div>
                </div>

              </div>
            </div>

            {/* PANEL 3: RIGHT PANEL - 5 Stage Executive Pipeline Columns */}
            <div className="flex-1 flex gap-3.5 overflow-x-scroll overflow-y-hidden custom-scrollbar pb-3 min-h-0">
              {pipelineStages.map((stageCol, index) => {
                // Filter deals matching this exact database stage and role visibility
                const colDeals = visibleDeals.filter(d => d.stage === stageCol.id);
                const colVal = colDeals.reduce((sum, d) => sum + (d.value || 0), 0);

                return (
                  <div
                    key={stageCol.id}
                    className="w-[270px] shrink-0 flex flex-col bg-crm-surface rounded-2xl overflow-hidden border border-crm-border shadow-lg"
                  >
                    {/* Column Header */}
                    <div className={clsx("p-3.5 border-b border-crm-border/80 flex items-center justify-between", stageCol.bgBorder)}>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <h3 className={clsx("font-extrabold text-xs uppercase tracking-wider", stageCol.color)}>
                            {stageCol.label}
                          </h3>
                        </div>
                        <p className="text-[10px] text-crm-muted mt-0.5 font-bold">
                          ${colVal.toLocaleString()} • {colDeals.length} Deals • {stageCol.defaultProb}% Prob.
                        </p>
                      </div>
                    </div>

                    {/* Column Body Droppable (Native HTML5) */}
                    <div
                      className="flex-1 p-3 space-y-3 overflow-y-auto custom-scrollbar transition-colors min-h-[200px]"
                      onDragOver={(e) => {
                        e.preventDefault(); // crucial to allow drop
                        e.currentTarget.classList.add('bg-crm-primary/10', 'border-2', 'border-dashed', 'border-crm-primary/50');
                      }}
                      onDragLeave={(e) => {
                        e.currentTarget.classList.remove('bg-crm-primary/10', 'border-2', 'border-dashed', 'border-crm-primary/50');
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        e.currentTarget.classList.remove('bg-crm-primary/10', 'border-2', 'border-dashed', 'border-crm-primary/50');
                        
                        const dealIdStr = e.dataTransfer.getData('dealId');
                        const leadIdStr = e.dataTransfer.getData('leadId');
                        
                        if (dealIdStr) {
                          onDropDeal(Number(dealIdStr), stageCol.id);
                        } else if (leadIdStr) {
                          onDropLead(leadIdStr, stageCol.id);
                        }
                      }}
                    >
                          {loading ? (
                            <div className="space-y-3">
                              {[...Array(2)].map((_, i) => (
                                <div key={i} className="bg-crm-card p-3.5 rounded-xl border border-crm-border animate-pulse h-24" />
                              ))}
                            </div>
                          ) : colDeals.length === 0 ? (
                            <div className="flex flex-col items-center justify-center h-32 gap-1 text-crm-border">
                              <Handshake className="w-6 h-6 opacity-30" />
                              <p className="text-[10px] text-crm-muted">No deals in stage</p>
                            </div>
                          ) : (
                            colDeals.map((deal, index) => {
                              const cardContent = (
                                <>
                                  {/* Top Card Info: Company Logo + Title */}
                                  <div className="flex items-start justify-between gap-2">
                                    <div className="flex items-center gap-2 min-w-0">
                                      <div className="w-7 h-7 rounded-lg bg-crm-surface border border-crm-border flex items-center justify-center shrink-0 font-extrabold text-[10px] text-crm-primary">
                                        <Building2 className="w-3.5 h-3.5 text-crm-primary" />
                                      </div>
                                      <div className="min-w-0">
                                        <h4 className="font-extrabold text-crm-text text-xs group-hover:text-crm-primary transition-colors truncate">
                                          {deal.title}
                                        </h4>
                                        <p className="text-[10px] text-crm-muted truncate">
                                          {deal.customerName || 'Enterprise Account'}
                                        </p>
                                      </div>
                                    </div>

                                    <span className="px-1.5 py-0.5 rounded text-[8px] font-extrabold uppercase border shrink-0 bg-blue-500/15 border-blue-500/30 text-blue-400">
                                      MEDIUM
                                    </span>
                                  </div>

                                  {/* Middle Card: Deal Value */}
                                  <div className="flex items-center justify-between bg-crm-surface p-2 rounded-lg border border-crm-border/60">
                                    <span className="text-[10px] text-crm-muted font-extrabold">Value</span>
                                    <span className="text-xs font-extrabold text-emerald-400">
                                      ${(deal.value || 0).toLocaleString()}
                                    </span>
                                  </div>

                                  {/* Bottom Card Footer: User Avatar + Date + Prob */}
                                  <div className="flex items-center justify-between text-[10px] text-crm-muted pt-1 border-t border-crm-border/50">
                                    <div className="flex items-center gap-1.5">
                                      <div className="w-5 h-5 rounded-full bg-crm-primary/20 text-crm-primary border border-crm-primary/40 flex items-center justify-center font-extrabold text-[8px]">
                                        {(deal.assignedToName || 'JP').substring(0, 2).toUpperCase()}
                                      </div>
                                      <span className="truncate max-w-[80px] text-crm-text font-bold">{deal.assignedToName || 'User'}</span>
                                    </div>

                                    <div className="flex items-center gap-2">
                                      <span className="flex items-center gap-0.5 text-crm-muted">
                                        <Calendar className="w-2.5 h-2.5" />
                                        {deal.closeDate ? new Date(deal.closeDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : 'Aug 15'}
                                      </span>
                                      <span className="font-extrabold text-purple-400">
                                        {deal.probability || stageCol.defaultProb}%
                                      </span>
                                    </div>
                                  </div>
                                </>
                              );

                              // If it's a drafted deal (just dropped), render visually differently (pulsing)
                              if ((deal as any).isDraft) {
                                return (
                                  <div
                                    key={deal.id}
                                    className="p-3.5 rounded-xl bg-crm-card border-2 border-dashed border-crm-primary/50 opacity-80 animate-pulse shadow-md flex flex-col justify-between gap-2.5 select-none"
                                  >
                                    {cardContent}
                                  </div>
                                );
                              }

                              return (
                                <div
                                  key={deal.id}
                                  draggable={true}
                                  onDragStart={(e) => {
                                    e.dataTransfer.setData('dealId', deal.id.toString());
                                    e.dataTransfer.effectAllowed = 'move';
                                    setTimeout(() => e.target && (e.target as HTMLElement).classList.add('opacity-50', 'ring-2', 'ring-crm-primary'), 0);
                                  }}
                                  onDragEnd={(e) => {
                                    (e.target as HTMLElement).classList.remove('opacity-50', 'ring-2', 'ring-crm-primary');
                                  }}
                                  onClick={() => navigate(`/deals/${deal.id}`)}
                                  className="p-3.5 rounded-xl bg-crm-card border border-crm-border/80 hover:border-crm-primary/70 cursor-grab active:cursor-grabbing group shadow-md flex flex-col justify-between gap-2.5 select-none transition-colors"
                                >
                                  {cardContent}
                                </div>
                              );
                            })
                          )}
                        </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>


    </div>
  );
};

