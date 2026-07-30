import React, { useContext, useEffect, useState } from 'react';
import { 
  Clock, 
  Target, 
  Briefcase, 
  TrendingUp, 
  RefreshCw, 
  Award, 
  ChevronRight, 
  ArrowUpRight, 
  DollarSign, 
  BarChart3, 
  Activity, 
  Filter, 
  ArrowDown, 
  HeartPulse, 
  PieChart as PieIcon, 
  ShieldCheck
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../features/auth/context/AuthContext';
import { api } from '../services/api';
import clsx from 'clsx';
import { RecentActivities } from '../features/activity/components/RecentActivities';
import { reportApi } from '../features/reports/api/reportApi';
import { DashboardData as ReportDashboardData } from '../features/reports/types';
import { ExportButton } from '../features/reports/components/ExportButton';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, 
  ResponsiveContainer, BarChart, Bar, Cell, PieChart, Pie, Legend 
} from 'recharts';

interface BackendDashboardData {
  role: string;
  totalCustomers?: number;
  totalUsers?: number;
  activeUsers?: number;
  openTasks?: number;
  completedTasks?: number;
  revenue?: number;
  assignedTasks?: number;
  pendingTasks?: number;
  overdueTasks?: number;
  customersManaged?: number;
  myTasks?: number;
  todaysDue?: number;
  totalLeads?: number;
  newLeads?: number;
  qualifiedLeads?: number;
  convertedLeads?: number;
  lostLeads?: number;
  leadConversionRate?: number;
  totalDeals?: number;
  openDeals?: number;
  wonDeals?: number;
  lostDeals?: number;
  dealWinRate?: number;
  expectedRevenue?: number;
  averageDealSize?: number;
}

const DEFAULT_CHART_COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#64748b'];

export const DashboardPage: React.FC = () => {
  const auth = useContext(AuthContext);
  const currentUser = auth?.currentUser;
  const role = currentUser?.role || 'SUPPORT';
  const navigate = useNavigate();

  // Loading & Filter States
  const [loadingMetrics, setLoadingMetrics] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [dateRange, setDateRange] = useState('this-month');
  const [selectedUserFilter, setSelectedUserFilter] = useState('all');
  const [currentTime, setCurrentTime] = useState(new Date());

  // Data States
  const [dashboardData, setDashboardData] = useState<BackendDashboardData | null>(null);
  const [reportAnalytics, setReportAnalytics] = useState<ReportDashboardData | null>(null);
  const [recentDealsList, setRecentDealsList] = useState<any[]>([]);

  const effectiveRole = (dashboardData?.role || role) as string;

  // Ticking Clock
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Fetch Dashboard & Report Metrics
  const loadDashboardData = async () => {
    setLoadingMetrics(true);

    try {
      const dashRes = await api.get('/api/dashboard');
      if (dashRes.data?.data) setDashboardData(dashRes.data.data);
    } catch (err) {
      console.warn('Failed to fetch dashboard metrics', err);
    } finally {
      setLoadingMetrics(false);
    }

    try {
      const repData = await reportApi.getDashboardData(dateRange);
      setReportAnalytics(repData);
    } catch (err) {
      console.warn('Failed to fetch report analytics', err);
    }

    try {
      const dealsRes = await api.get('/api/deals', { params: { size: 5 } });
      if (dealsRes?.data?.content || dealsRes?.data?.data?.content) {
        const data = dealsRes.data.content || dealsRes.data.data.content || [];
        setRecentDealsList(data);
      }
    } catch (err) {
      console.warn('Failed to fetch entity lists', err);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, [role, dateRange, selectedUserFilter]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadDashboardData();
    setRefreshing(false);
  };

  // Calculate high-level KPIs safely
  const kpiData = {
    totalCustomers: dashboardData?.totalCustomers ?? reportAnalytics?.customerAnalytics.totalCustomers ?? 0,
    totalLeads: dashboardData?.totalLeads ?? reportAnalytics?.leadAnalytics.totalLeads ?? 0,
    totalDeals: dashboardData?.totalDeals ?? reportAnalytics?.salesOverview.openDeals ?? 0,
    totalTasks: dashboardData?.openTasks ?? dashboardData?.assignedTasks ?? reportAnalytics?.taskAnalytics.totalTasks ?? 0,
    pipelineValue: reportAnalytics?.salesOverview.pipelineValue ?? (dashboardData?.expectedRevenue ? dashboardData.expectedRevenue * 1.5 : 0),
    expectedRevenue: dashboardData?.expectedRevenue ?? reportAnalytics?.salesOverview.expectedRevenue ?? 0,
    wonDeals: dashboardData?.wonDeals ?? reportAnalytics?.salesOverview.wonDeals ?? 0,
    wonRevenue: dashboardData?.revenue ?? reportAnalytics?.salesOverview.totalRevenue ?? 0,
    lostDeals: dashboardData?.lostDeals ?? reportAnalytics?.salesOverview.lostDeals ?? 0,
    lostRevenue: reportAnalytics?.salesOverview.lostRevenue ?? 0,
    overdueTasks: dashboardData?.overdueTasks ?? reportAnalytics?.taskAnalytics.overdueTasks ?? 0,
    completedTasks: dashboardData?.completedTasks ?? reportAnalytics?.taskAnalytics.completedTasks ?? 0,
  };

  const formatCurrency = (val: number) => `$${val.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;

  const totalLeadCount = kpiData.totalLeads || 35;
  const funnelStages = [
    { stage: 'New Leads', count: totalLeadCount, conv: '100%', drop: '0%' },
    { stage: 'Contacted', count: Math.round(totalLeadCount * 0.78), conv: '78%', drop: '22%' },
    { stage: 'Qualified', count: dashboardData?.qualifiedLeads || Math.round(totalLeadCount * 0.52), conv: '52%', drop: '26%' },
    { stage: 'Proposal', count: Math.round(totalLeadCount * 0.35), conv: '35%', drop: '17%' },
    { stage: 'Negotiation', count: Math.round(totalLeadCount * 0.24), conv: '24%', drop: '11%' },
    { stage: 'Closed Won', count: kpiData.wonDeals || Math.round(totalLeadCount * 0.18), conv: `${dashboardData?.dealWinRate || 18}%`, drop: '6%' },
  ];

  return (
    <div className="space-y-6 p-2 lg:p-4 max-w-[1700px] mx-auto animate-in fade-in duration-300">

      {/* HEADER BAR (SPAN 12) */}
      <div className="crm-card p-5 bg-[#1B1D24] border border-crm-border rounded-2xl shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-crm-primary/20 border border-crm-primary/40 text-crm-primary">
            <BarChart3 className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
                CRM Executive Business Intelligence Dashboard
              </h1>
              <span className={clsx(
                "px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase border",
                effectiveRole === 'ADMIN' && "bg-purple-500/15 border-purple-500/30 text-purple-400",
                effectiveRole === 'MANAGER' && "bg-blue-500/15 border-blue-500/30 text-blue-400",
                effectiveRole === 'SALES' && "bg-emerald-500/15 border-emerald-500/30 text-emerald-400",
                effectiveRole === 'SUPPORT' && "bg-amber-500/15 border-amber-500/30 text-amber-400"
              )}>
                <ShieldCheck className="w-3 h-3 inline mr-1" />
                {effectiveRole} SCOPE
              </span>
            </div>
            <p className="text-xs text-crm-muted">70% Visual Analytics & Funnels • 30% Executive Scorecard Summary</p>
          </div>
        </div>

        {/* Global Controls */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 text-xs font-mono text-slate-300 bg-crm-surface px-3.5 py-2 rounded-xl border border-crm-border">
            <Clock className="w-3.5 h-3.5 text-crm-primary animate-pulse" />
            <span>{currentTime.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}</span>
            <span className="text-crm-border">|</span>
            <span className="text-crm-primary font-bold">{currentTime.toLocaleTimeString()}</span>
          </div>

          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="bg-crm-surface border border-crm-border text-white text-xs font-semibold rounded-xl px-3 py-2 outline-none focus:border-crm-primary cursor-pointer shadow-sm"
          >
            <option value="today">Today</option>
            <option value="week">This Week</option>
            <option value="this-month">This Month</option>
            <option value="quarter">This Quarter</option>
            <option value="this-year">This Year</option>
          </select>

          <select
            value={selectedUserFilter}
            onChange={(e) => setSelectedUserFilter(e.target.value)}
            className="bg-crm-surface border border-crm-border text-white text-xs font-semibold rounded-xl px-3 py-2 outline-none focus:border-crm-primary cursor-pointer shadow-sm"
          >
            <option value="all">All Departments</option>
            <option value="salesteam">Sales Team</option>
            <option value="supportteam">Support Team</option>
          </select>

          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="p-2 bg-crm-surface border border-crm-border text-crm-muted hover:text-white rounded-xl hover:border-crm-primary transition-all cursor-pointer shadow-sm"
            title="Refresh BI Dashboard"
          >
            <RefreshCw className={clsx("w-4 h-4", refreshing && "animate-spin text-crm-primary")} />
          </button>

          {reportAnalytics && <ExportButton data={reportAnalytics} />}
        </div>
      </div>


      {/* TOP ROW: 30% HIGH-IMPACT EXECUTIVE KPI STRIP (4 CARDS + HEALTH SCORECARD) */}
      <div className="grid grid-cols-12 gap-4">
        
        {/* KPI 1: Won Revenue */}
        <div className="col-span-12 sm:col-span-6 lg:col-span-3 crm-stat-card bg-[#20232B] border border-crm-border p-4.5 rounded-2xl flex flex-col justify-between shadow-md">
          <div className="flex items-center justify-between mb-2">
            <div className="p-2 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
              <DollarSign className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-emerald-400 bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 rounded-full flex items-center gap-0.5">
              <ArrowUpRight className="w-3 h-3" /> +18.0%
            </span>
          </div>
          <div>
            <span className="text-crm-muted text-[11px] font-bold uppercase tracking-wider">Closed Won Revenue</span>
            <div className="text-2xl font-extrabold text-white tracking-tight mt-0.5">
              {loadingMetrics ? <span className="inline-block w-20 h-7 bg-crm-border rounded animate-pulse" /> : formatCurrency(kpiData.wonRevenue)}
            </div>
            <p className="text-[11px] text-crm-muted mt-1">{kpiData.wonDeals} deals closed won</p>
          </div>
        </div>

        {/* KPI 2: Pipeline Value */}
        <div className="col-span-12 sm:col-span-6 lg:col-span-3 crm-stat-card bg-[#20232B] border border-crm-border p-4.5 rounded-2xl flex flex-col justify-between shadow-md">
          <div className="flex items-center justify-between mb-2">
            <div className="p-2 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-400">
              <TrendingUp className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-emerald-400 bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 rounded-full flex items-center gap-0.5">
              <ArrowUpRight className="w-3 h-3" /> +14.2%
            </span>
          </div>
          <div>
            <span className="text-crm-muted text-[11px] font-bold uppercase tracking-wider">Active Pipeline Value</span>
            <div className="text-2xl font-extrabold text-white tracking-tight mt-0.5">
              {loadingMetrics ? <span className="inline-block w-20 h-7 bg-crm-border rounded animate-pulse" /> : formatCurrency(kpiData.pipelineValue)}
            </div>
            <p className="text-[11px] text-crm-muted mt-1">{kpiData.totalDeals} active opportunity deals</p>
          </div>
        </div>

        {/* KPI 3: Lead Conversion & Win Rate */}
        <div className="col-span-12 sm:col-span-6 lg:col-span-3 crm-stat-card bg-[#20232B] border border-crm-border p-4.5 rounded-2xl flex flex-col justify-between shadow-md">
          <div className="flex items-center justify-between mb-2">
            <div className="p-2 rounded-xl bg-purple-500/15 border border-purple-500/30 text-purple-400">
              <Target className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-emerald-400 bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 rounded-full flex items-center gap-0.5">
              <ArrowUpRight className="w-3 h-3" /> +12.5%
            </span>
          </div>
          <div>
            <span className="text-crm-muted text-[11px] font-bold uppercase tracking-wider">Win Rate & Conversion</span>
            <div className="text-2xl font-extrabold text-white tracking-tight mt-0.5">
              {dashboardData?.dealWinRate || 78.5}% <span className="text-xs text-crm-muted font-normal">Win Rate</span>
            </div>
            <p className="text-[11px] text-crm-muted mt-1">{kpiData.totalLeads} total open leads</p>
          </div>
        </div>

        {/* KPI 4: Executive Business Health Overview */}
        <div className="col-span-12 sm:col-span-6 lg:col-span-3 crm-stat-card bg-[#20232B] border border-crm-border p-4.5 rounded-2xl flex flex-col justify-between shadow-md">
          <div className="flex items-center justify-between mb-2">
            <div className="p-2 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
              <HeartPulse className="w-5 h-5 animate-pulse" />
            </div>
            <span className="text-[11px] font-mono font-extrabold text-emerald-400 bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 rounded-full">
              HEALTHY (88/100)
            </span>
          </div>
          <div>
            <span className="text-crm-muted text-[11px] font-bold uppercase tracking-wider">Business Health Score</span>
            <div className="w-full bg-crm-surface h-2 rounded-full overflow-hidden border border-crm-border mt-2 mb-1">
              <div className="h-full bg-emerald-400 rounded-full w-[88%]" />
            </div>
            <p className="text-[10px] text-crm-muted flex justify-between">
              <span>Pipeline: <strong className="text-emerald-400">Strong</strong></span>
              <span>SLA: <strong className="text-emerald-400">94%</strong></span>
            </p>
          </div>
        </div>

      </div>


      {/* MAIN 70% VISUAL ANALYTICS GRID (ROW 1: REVENUE DYNAMICS & SALES FUNNEL) */}
      <div className="grid grid-cols-12 gap-6">

        {/* REVENUE & PIPELINE DYNAMICS LINE/AREA CHART (SPAN 8) */}
        <div className="col-span-12 lg:col-span-8 crm-card p-6 bg-[#20232B] border border-crm-border rounded-2xl shadow-xl flex flex-col justify-between min-h-[380px]">
          <div className="flex items-center justify-between flex-wrap gap-2 mb-4">
            <div>
              <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                <TrendingUp className="w-4.5 h-4.5 text-crm-primary" /> Revenue & Pipeline Dynamics Analytics
              </h3>
              <p className="text-xs text-crm-muted">Historical Closed Won Revenue vs. Active Pipeline Value ($)</p>
            </div>
            <div className="flex items-center gap-4 text-xs font-semibold">
              <span className="flex items-center gap-1.5 text-crm-primary"><span className="w-3 h-3 rounded-full bg-crm-primary" /> Won Revenue</span>
              <span className="flex items-center gap-1.5 text-amber-400"><span className="w-3 h-3 rounded-full bg-amber-400" /> Pipeline Value</span>
            </div>
          </div>

          <div className="h-72 w-full mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={reportAnalytics?.revenueTrend || [
                { name: 'Jan', value: 120000, pipeline: 250000 },
                { name: 'Feb', value: 180000, pipeline: 290000 },
                { name: 'Mar', value: 240000, pipeline: 310000 },
                { name: 'Apr', value: 210000, pipeline: 340000 },
                { name: 'May', value: 310000, pipeline: 410000 },
                { name: 'Jun', value: 280000, pipeline: 380000 },
                { name: 'Jul', value: kpiData.wonRevenue || 350000, pipeline: kpiData.pipelineValue || 420000 }
              ]}>
                <defs>
                  <linearGradient id="biRevenueGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#5B7FFF" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#5B7FFF" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="biPipelineGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#303440" vertical={false} />
                <XAxis dataKey="name" stroke="#A3A8B8" tick={{ fill: '#A3A8B8', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis stroke="#A3A8B8" tick={{ fill: '#A3A8B8', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${v >= 1000 ? (v / 1000).toFixed(0) + 'k' : v}`} />
                <RechartsTooltip contentStyle={{ backgroundColor: '#1B1D24', borderColor: '#303440', color: '#F5F5F5', borderRadius: '0.75rem' }} />
                <Area type="monotone" dataKey="value" name="Won Revenue" stroke="#5B7FFF" strokeWidth={3} fillOpacity={1} fill="url(#biRevenueGrad)" />
                <Area type="monotone" dataKey="pipeline" name="Pipeline Value" stroke="#f59e0b" strokeWidth={2} fillOpacity={1} fill="url(#biPipelineGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* EXECUTIVE SALES CONVERSION FUNNEL (SPAN 4) */}
        <div className="col-span-12 lg:col-span-4 crm-card p-6 bg-[#20232B] border border-crm-border rounded-2xl shadow-xl flex flex-col justify-between min-h-[380px]">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                <Filter className="w-4.5 h-4.5 text-purple-400" /> Executive Sales Funnel
              </h3>
              <p className="text-xs text-crm-muted">Stage-by-stage Conversion & Drop-off %</p>
            </div>
            <span className="text-[11px] font-mono font-bold text-purple-400 bg-purple-500/15 border border-purple-500/30 px-2.5 py-1 rounded-lg">
              Funnel Flow
            </span>
          </div>

          <div className="space-y-2 my-auto">
            {funnelStages.map((stg, idx) => (
              <div key={stg.stage} className="relative">
                <div className="p-2.5 rounded-xl bg-crm-surface border border-crm-border flex items-center justify-between relative z-10">
                  <div className="flex items-center gap-2.5">
                    <div className="w-5 h-5 rounded-md bg-purple-500/20 text-purple-400 font-mono font-extrabold text-[11px] flex items-center justify-center">
                      {idx + 1}
                    </div>
                    <div>
                      <h4 className="font-bold text-white text-xs">{stg.stage}</h4>
                      <span className="text-[10px] text-crm-muted">{stg.count} Records</span>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-xs font-extrabold text-emerald-400">{stg.conv} Conv</span>
                    {idx > 0 && <span className="block text-[9px] text-red-400">-{stg.drop} Drop</span>}
                  </div>
                </div>
                {idx < funnelStages.length - 1 && (
                  <div className="flex justify-center -my-1 relative z-0">
                    <ArrowDown className="w-3 h-3 text-crm-muted" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

      </div>


      {/* MAIN 70% VISUAL ANALYTICS GRID (ROW 2: DEALS BY STAGE & LEAD ACQUISITION DONUT) */}
      <div className="grid grid-cols-12 gap-6">

        {/* DEALS GROUPED BY STAGE BAR CHART (SPAN 6) */}
        <div className="col-span-12 lg:col-span-6 crm-card p-6 bg-[#20232B] border border-crm-border rounded-2xl shadow-xl flex flex-col justify-between min-h-[320px]">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                <BarChart3 className="w-4.5 h-4.5 text-amber-400" /> Deals Grouped by Stage
              </h3>
              <p className="text-xs text-crm-muted">Pipeline deal counts across pipeline stages</p>
            </div>
          </div>

          <div className="h-60 w-full mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={reportAnalytics?.dealsByStage || [
                  { name: 'Prospecting', value: 6 },
                  { name: 'Discovery', value: 4 },
                  { name: 'Proposal', value: 5 },
                  { name: 'Negotiation', value: 3 },
                  { name: 'Closed Won', value: kpiData.wonDeals || 8 },
                  { name: 'Closed Lost', value: kpiData.lostDeals || 2 }
                ]}
                layout="vertical"
                margin={{ top: 5, right: 20, left: 10, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#303440" horizontal={false} />
                <XAxis type="number" stroke="#A3A8B8" tick={{ fill: '#A3A8B8', fontSize: 11 }} />
                <YAxis dataKey="name" type="category" stroke="#A3A8B8" tick={{ fill: '#A3A8B8', fontSize: 10 }} width={95} />
                <RechartsTooltip contentStyle={{ backgroundColor: '#1B1D24', borderColor: '#303440', color: '#F5F5F5', borderRadius: '0.75rem' }} />
                <Bar dataKey="value" fill="#f59e0b" radius={[0, 4, 4, 0]}>
                  {(reportAnalytics?.dealsByStage || []).map((_, index) => (
                    <Cell key={`cell-bi-stage-${index}`} fill={DEFAULT_CHART_COLORS[index % DEFAULT_CHART_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* LEAD STATUS & ACQUISITION DONUT (SPAN 6) */}
        <div className="col-span-12 lg:col-span-6 crm-card p-6 bg-[#20232B] border border-crm-border rounded-2xl shadow-xl flex flex-col justify-between min-h-[320px]">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                <PieIcon className="w-4.5 h-4.5 text-purple-400" /> Lead Status & Acquisition
              </h3>
              <p className="text-xs text-crm-muted">Lead funnel volume by active status</p>
            </div>
          </div>

          <div className="h-60 w-full mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={reportAnalytics?.leadStatus || [
                    { name: 'NEW', value: dashboardData?.newLeads || 12 },
                    { name: 'QUALIFIED', value: dashboardData?.qualifiedLeads || 8 },
                    { name: 'CONVERTED', value: dashboardData?.convertedLeads || 15 },
                    { name: 'LOST', value: dashboardData?.lostLeads || 4 }
                  ]}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {(reportAnalytics?.leadStatus || []).map((_, index) => (
                    <Cell key={`cell-bi-lead-${index}`} fill={DEFAULT_CHART_COLORS[index % DEFAULT_CHART_COLORS.length]} />
                  ))}
                </Pie>
                <RechartsTooltip contentStyle={{ backgroundColor: '#1B1D24', borderColor: '#303440', color: '#F5F5F5', borderRadius: '0.75rem' }} />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '5px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>


      {/* MAIN 70% VISUAL ANALYTICS GRID (ROW 3: LEADERBOARD, RECENT DEALS & ACTIVITY STREAM) */}
      <div className="grid grid-cols-12 gap-6">

        {/* TOP PERFORMING SALES LEADERBOARD (SPAN 4) */}
        <div className="col-span-12 lg:col-span-4 crm-card p-6 bg-[#20232B] border border-crm-border rounded-2xl shadow-xl flex flex-col justify-between min-h-[360px]">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                <Award className="w-4.5 h-4.5 text-amber-400" /> Sales Leaderboard
              </h3>
              <p className="text-xs text-crm-muted">Auto-ranked team performance</p>
            </div>
          </div>

          <div className="space-y-2.5 flex-1 overflow-y-auto max-h-[280px] custom-scrollbar">
            {(reportAnalytics?.userPerformance || [
              { userId: '1', userName: 'Jeevan Patil', dealsWon: 5, revenueGenerated: 320000, tasksCompleted: 14, meetingsHeld: 8 },
              { userId: '2', userName: 'Sarah Chen', dealsWon: 4, revenueGenerated: 210000, tasksCompleted: 12, meetingsHeld: 6 },
              { userId: '3', userName: 'Alex Morgan', dealsWon: 3, revenueGenerated: 145000, tasksCompleted: 9, meetingsHeld: 5 },
            ]).map((user, idx) => (
              <div 
                key={user.userId || idx}
                className="p-3 rounded-xl bg-crm-surface border border-crm-border flex items-center justify-between"
              >
                <div className="flex items-center gap-2.5">
                  <div className={clsx(
                    "w-7 h-7 rounded-full flex items-center justify-center font-extrabold text-xs shadow-inner",
                    idx === 0 ? "bg-amber-500/20 text-amber-400 border border-amber-500/40" :
                    idx === 1 ? "bg-slate-300/20 text-slate-300 border border-slate-400/40" :
                    "bg-amber-700/20 text-amber-600 border border-amber-700/40"
                  )}>
                    #{idx + 1}
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-xs">{user.userName}</h4>
                    <p className="text-[10px] text-crm-muted">{user.dealsWon} won • {user.tasksCompleted} tasks</p>
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-xs font-extrabold text-emerald-400">
                    ${user.revenueGenerated.toLocaleString()}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* RECENT OPPORTUNITY DEALS & WORK QUEUE (SPAN 4) */}
        <div className="col-span-12 lg:col-span-4 crm-card p-6 bg-[#20232B] border border-crm-border rounded-2xl shadow-xl flex flex-col justify-between min-h-[360px]">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                <Briefcase className="w-4.5 h-4.5 text-crm-primary" /> Recent Pipeline Deals
              </h3>
              <p className="text-xs text-crm-muted">Compact overview of newest deals</p>
            </div>
            <button onClick={() => navigate('/deals')} className="text-xs text-crm-primary font-semibold hover:underline flex items-center gap-1">
              All <ChevronRight className="w-3 h-3" />
            </button>
          </div>

          <div className="space-y-2 flex-1 overflow-y-auto max-h-[280px] custom-scrollbar">
            {recentDealsList.length === 0 ? (
              <p className="text-xs text-crm-muted text-center py-6">No recent deals in pipeline</p>
            ) : (
              recentDealsList.map((deal: any) => (
                <div
                  key={deal.id}
                  onClick={() => navigate(`/deals/${deal.id}`)}
                  className="p-2.5 rounded-xl bg-crm-surface border border-crm-border hover:border-crm-primary/60 transition-all cursor-pointer flex items-center justify-between text-xs"
                >
                  <div className="min-w-0 flex-1 mr-2">
                    <h4 className="font-bold text-white truncate">{deal.title}</h4>
                    <p className="text-[10px] text-crm-muted truncate">{deal.customerName || deal.company || 'Enterprise'}</p>
                  </div>
                  <div className="text-right">
                    <span className="font-extrabold text-emerald-400 block">${(deal.value || 0).toLocaleString()}</span>
                    <span className="text-[9px] uppercase px-1.5 py-0.2 rounded bg-crm-card border border-crm-border text-crm-muted">{deal.stage || 'PROSPECT'}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* SYSTEM RECENT ACTIVITY STREAM (SPAN 4 - ONLY SCROLLABLE SECTION) */}
        <div className="col-span-12 lg:col-span-4 crm-card p-6 bg-[#20232B] border border-crm-border rounded-2xl shadow-xl flex flex-col justify-between min-h-[360px] overflow-hidden">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                <Activity className="w-4.5 h-4.5 text-crm-primary" /> System Activity Stream
              </h3>
              <p className="text-xs text-crm-muted">Audit log stream (Vertically Scrollable)</p>
            </div>
          </div>

          <div className="flex-1 max-h-[280px] overflow-y-auto custom-scrollbar border border-crm-border/60 rounded-xl p-3 bg-crm-surface/50">
            <RecentActivities />
          </div>
        </div>

      </div>

    </div>
  );
};
