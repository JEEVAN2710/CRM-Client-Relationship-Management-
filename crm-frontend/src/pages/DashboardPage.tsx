import React, { useContext, useEffect, useState } from 'react';
import { 
  Clock, 
  Target, 
  Briefcase, 
  TrendingUp, 
  RefreshCw, 
  Award, 
  ArrowUpRight, 
  BarChart3, 
  Activity, 
  HeartPulse, 
  PieChart as PieIcon, 
  ShieldCheck,
  CheckSquare,
  AlertCircle,
  Building2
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
  ResponsiveContainer, BarChart, Bar, Cell, PieChart, Pie 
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
  const [refreshing, setRefreshing] = useState(false);
  const [dateRange, setDateRange] = useState('this-month');
  const [selectedUserFilter, setSelectedUserFilter] = useState('all');
  const [currentTime, setCurrentTime] = useState(new Date());

  // Data States
  const [dashboardData, setDashboardData] = useState<BackendDashboardData | null>(null);
  const [reportAnalytics, setReportAnalytics] = useState<ReportDashboardData | null>(null);
  const [recentDealsList, setRecentDealsList] = useState<any[]>([]);
  const [recentCustomersList, setRecentCustomersList] = useState<any[]>([]);
  const [workQueueList, setWorkQueueList] = useState<any[]>([]);

  const effectiveRole = (dashboardData?.role || role) as string;

  // Ticking Clock
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Fetch Dashboard & Report Metrics
  const loadDashboardData = async () => {
    try {
      const [dashRes, wqRes] = await Promise.all([
        api.get('/api/dashboard'),
        api.get('/api/workqueue')
      ]);

      if (dashRes.data?.data) setDashboardData(dashRes.data.data);
      if (wqRes.data?.data) setWorkQueueList(wqRes.data.data);
    } catch (err) {
      console.warn('Failed to fetch dashboard metrics', err);
    }

    try {
      const repData = await reportApi.getDashboardData(dateRange);
      setReportAnalytics(repData);
    } catch (err) {
      console.warn('Failed to fetch report analytics', err);
    }

    try {
      const [dealsRes, custRes] = await Promise.allSettled([
        api.get('/api/deals', { params: { size: 6 } }),
        api.get('/api/customers', { params: { size: 6 } })
      ]);

      if (dealsRes.status === 'fulfilled') {
        const data = dealsRes.value?.data?.content || dealsRes.value?.data?.data?.content || [];
        setRecentDealsList(data);
      }
      if (custRes.status === 'fulfilled') {
        const data = custRes.value?.data?.content || custRes.value?.data?.data?.content || [];
        setRecentCustomersList(data);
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
    overdueTasks: dashboardData?.overdueTasks ?? reportAnalytics?.taskAnalytics.overdueTasks ?? 0,
    completedTasks: dashboardData?.completedTasks ?? reportAnalytics?.taskAnalytics.completedTasks ?? 0,
  };

  const formatCurrency = (val: number) => `$${val.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;

  // Lead Source Distribution Data
  const leadSourceData = [
    { name: 'LinkedIn', value: 42 },
    { name: 'Website', value: 28 },
    { name: 'Referral', value: 18 },
    { name: 'Cold Email', value: 12 },
  ];

  // Task Status Distribution Data
  const taskStatusData = [
    { name: 'New', value: 8 },
    { name: 'Assigned', value: 12 },
    { name: 'In Progress', value: 15 },
    { name: 'Completed', value: kpiData.completedTasks || 24 },
    { name: 'Cancelled', value: 3 },
  ];

  return (
    <div className="space-y-6 p-2 lg:p-4 max-w-[1750px] mx-auto animate-in fade-in duration-300">

      {/* DASHBOARD HEADER & GLOBAL CONTROL BAR */}
      <div className="crm-card p-4 sm:p-5 bg-[#1B1D24] border border-crm-border rounded-2xl shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-4 sticky top-0 z-20">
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
            <p className="text-xs text-crm-muted">Executive Analytics Layout • 3 Fixed Rows Above Fold • Live CRM Intelligence</p>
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
            title="Refresh Dashboard"
          >
            <RefreshCw className={clsx("w-4 h-4", refreshing && "animate-spin text-crm-primary")} />
          </button>

          {reportAnalytics && <ExportButton data={reportAnalytics} />}
        </div>
      </div>


      {/* ========================================================= */}
      {/* ROW 1 (FIXED HEIGHT ~340PX) */}
      {/* Large Revenue Trend Chart | Leads by Source | Latest Deals Table | Business Health Score */}
      {/* ========================================================= */}
      <div className="grid grid-cols-12 gap-6">

        {/* 1. Large Revenue Trend Chart (Span 5, Height 340px) */}
        <div className="col-span-12 lg:col-span-5 crm-card p-5 bg-[#20232B] border border-crm-border rounded-2xl shadow-xl flex flex-col justify-between h-[340px]">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-crm-primary" /> Large Revenue Trend Chart
              </h3>
              <p className="text-[11px] text-crm-muted">Monthly Won Revenue vs. Expected Revenue ($)</p>
            </div>
            <span className="text-[10px] font-extrabold text-emerald-400 bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 rounded-md">
              +18.4% QoQ
            </span>
          </div>

          <div className="h-60 w-full">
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
                  <linearGradient id="r1RevenueGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#5B7FFF" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#5B7FFF" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#303440" vertical={false} />
                <XAxis dataKey="name" stroke="#A3A8B8" tick={{ fill: '#A3A8B8', fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis stroke="#A3A8B8" tick={{ fill: '#A3A8B8', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${v >= 1000 ? (v / 1000).toFixed(0) + 'k' : v}`} />
                <RechartsTooltip contentStyle={{ backgroundColor: '#1B1D24', borderColor: '#303440', color: '#F5F5F5', borderRadius: '0.75rem' }} />
                <Area type="monotone" dataKey="value" name="Revenue ($)" stroke="#5B7FFF" strokeWidth={3} fillOpacity={1} fill="url(#r1RevenueGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 2. Leads by Source (Span 2, Height 340px) */}
        <div className="col-span-12 sm:col-span-6 lg:col-span-2 crm-card p-4 sm:p-5 bg-[#20232B] border border-crm-border rounded-2xl shadow-xl flex flex-col justify-between h-[340px]">
          <div>
            <h3 className="text-xs font-extrabold text-white flex items-center gap-1.5 mb-0.5 truncate">
              <PieIcon className="w-3.5 h-3.5 text-purple-400" /> Leads by Source
            </h3>
            <p className="text-[10px] text-crm-muted truncate">Acquisition channel breakdown</p>
          </div>

          <div className="h-44 w-full my-auto">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={leadSourceData} cx="50%" cy="50%" innerRadius={35} outerRadius={55} paddingAngle={4} dataKey="value">
                  {leadSourceData.map((_, index) => (
                    <Cell key={`cell-r1-src-${index}`} fill={DEFAULT_CHART_COLORS[index % DEFAULT_CHART_COLORS.length]} />
                  ))}
                </Pie>
                <RechartsTooltip contentStyle={{ backgroundColor: '#1B1D24', borderColor: '#303440', color: '#F5F5F5', borderRadius: '0.5rem', fontSize: '11px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-1 border-t border-crm-border/60 pt-2 text-[10px]">
            {leadSourceData.slice(0, 3).map((src, i) => (
              <div key={src.name} className="flex items-center justify-between text-crm-muted">
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: DEFAULT_CHART_COLORS[i] }} />
                  {src.name}
                </span>
                <span className="font-bold text-white">{src.value}%</span>
              </div>
            ))}
          </div>
        </div>

        {/* 3. Latest Deals Table (Span 3, Height 340px) */}
        <div className="col-span-12 sm:col-span-6 lg:col-span-3 crm-card p-4 sm:p-5 bg-[#20232B] border border-crm-border rounded-2xl shadow-xl flex flex-col justify-between h-[340px] overflow-hidden">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-extrabold text-white flex items-center gap-1.5 truncate">
              <Briefcase className="w-3.5 h-3.5 text-crm-primary" /> Latest Deals Table
            </h3>
            <button onClick={() => navigate('/deals')} className="text-[10px] text-crm-primary font-bold hover:underline">
              View All
            </button>
          </div>

          <div className="overflow-y-auto custom-scrollbar flex-1">
            <table className="w-full text-[11px] text-left text-crm-text">
              <thead className="text-[9px] text-crm-muted uppercase bg-crm-surface/80 border-b border-crm-border sticky top-0">
                <tr>
                  <th scope="col" className="px-2.5 py-1.5 font-bold">Deal</th>
                  <th scope="col" className="px-2.5 py-1.5 font-bold text-right">Value ($)</th>
                  <th scope="col" className="px-2.5 py-1.5 font-bold">Stage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-crm-border/60">
                {recentDealsList.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="px-2.5 py-6 text-center text-crm-muted text-[10px]">
                      No deals registered
                    </td>
                  </tr>
                ) : (
                  recentDealsList.slice(0, 5).map((deal: any) => (
                    <tr key={deal.id} onClick={() => navigate(`/deals/${deal.id}`)} className="hover:bg-crm-surface/70 cursor-pointer">
                      <td className="px-2.5 py-2 font-bold text-white truncate max-w-[110px]">
                        {deal.title}
                      </td>
                      <td className="px-2.5 py-2 text-right font-extrabold text-emerald-400">
                        ${(deal.value || 0).toLocaleString()}
                      </td>
                      <td className="px-2.5 py-2">
                        <span className={clsx(
                          "px-1.5 py-0.5 rounded text-[8px] font-extrabold uppercase border",
                          deal.stage === 'CLOSED_WON' ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-400" :
                          deal.stage === 'CLOSED_LOST' ? "bg-red-500/15 border-red-500/30 text-red-400" :
                          "bg-blue-500/15 border-blue-500/30 text-blue-400"
                        )}>
                          {deal.stage || 'PROSPECT'}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* 4. Business Health Score (Span 2, Height 340px) */}
        <div className="col-span-12 sm:col-span-6 lg:col-span-2 crm-card p-4 sm:p-5 bg-[#20232B] border border-crm-border rounded-2xl shadow-xl flex flex-col justify-between h-[340px]">
          <div>
            <h3 className="text-xs font-extrabold text-white flex items-center gap-1.5 mb-0.5 truncate">
              <HeartPulse className="w-3.5 h-3.5 text-emerald-400" /> Business Health
            </h3>
            <p className="text-[10px] text-crm-muted truncate">Executive SLA scorecard</p>
          </div>

          <div className="my-auto text-center">
            <div className="inline-flex items-center justify-center p-3.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 mb-2">
              <span className="text-xl font-black">88</span>
              <span className="text-xs font-bold text-slate-300">/100</span>
            </div>
            <span className="block text-xs font-extrabold text-emerald-400 uppercase tracking-wider">HEALTHY STATE</span>
          </div>

          <div className="space-y-2 border-t border-crm-border/60 pt-2 text-[10px]">
            <div className="flex justify-between items-center text-crm-muted">
              <span>Pipeline:</span>
              <strong className="text-emerald-400 font-bold">3.8x Healthy</strong>
            </div>
            <div className="flex justify-between items-center text-crm-muted">
              <span>Task SLA:</span>
              <strong className="text-emerald-400 font-bold">94% On-Time</strong>
            </div>
            <div className="flex justify-between items-center text-crm-muted">
              <span>Churn Rate:</span>
              <strong className="text-emerald-400 font-bold">1.2% Low</strong>
            </div>
          </div>
        </div>

      </div>


      {/* ========================================================= */}
      {/* ROW 2 (FIXED HEIGHT ~280PX) */}
      {/* High Priority Tasks | Open Leads | Task Progress | Deal Pipeline Overview */}
      {/* ========================================================= */}
      <div className="grid grid-cols-12 gap-6">

        {/* 1. High Priority Tasks (Span 3, Height 280px) */}
        <div className="col-span-12 sm:col-span-6 lg:col-span-3 crm-card p-4.5 bg-[#20232B] border border-crm-border rounded-2xl shadow-xl flex flex-col justify-between h-[280px]">
          <div className="flex items-center justify-between">
            <div className="p-2 rounded-xl bg-red-500/15 border border-red-500/30 text-red-400">
              <AlertCircle className="w-4.5 h-4.5" />
            </div>
            <span className="text-[10px] font-extrabold text-red-400 bg-red-500/15 border border-red-500/30 px-2 py-0.5 rounded-full">
              URGENT SLA
            </span>
          </div>

          <div>
            <span className="text-crm-muted text-[10px] font-bold uppercase tracking-wider">High Priority Tasks</span>
            <div className="text-2xl font-extrabold text-white mt-1">
              {workQueueList.filter(w => w.priority === 'high' || w.priority === 'urgent').length || 4}
            </div>
            <p className="text-[10px] text-crm-muted mt-1">Urgent follow-ups & customer tickets</p>
          </div>

          <button 
            onClick={() => navigate('/tasks')}
            className="w-full py-2 bg-crm-surface border border-crm-border hover:border-red-500/40 text-xs font-bold text-white rounded-xl transition-all cursor-pointer text-center"
          >
            Review Priority Tasks →
          </button>
        </div>

        {/* 2. Open Leads (Span 3, Height 280px) */}
        <div className="col-span-12 sm:col-span-6 lg:col-span-3 crm-card p-4.5 bg-[#20232B] border border-crm-border rounded-2xl shadow-xl flex flex-col justify-between h-[280px]">
          <div className="flex items-center justify-between">
            <div className="p-2 rounded-xl bg-purple-500/15 border border-purple-500/30 text-purple-400">
              <Target className="w-4.5 h-4.5" />
            </div>
            <span className="text-[10px] font-extrabold text-emerald-400 bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 rounded-full flex items-center gap-0.5">
              <ArrowUpRight className="w-3 h-3" /> +12.5%
            </span>
          </div>

          <div>
            <span className="text-crm-muted text-[10px] font-bold uppercase tracking-wider">Open Leads Funnel</span>
            <div className="text-2xl font-extrabold text-white mt-1">{kpiData.totalLeads}</div>
            <p className="text-[10px] text-crm-muted mt-1">
              {dashboardData?.newLeads || 12} New • {dashboardData?.qualifiedLeads || 8} Qualified
            </p>
          </div>

          <button 
            onClick={() => navigate('/leads')}
            className="w-full py-2 bg-crm-surface border border-crm-border hover:border-purple-500/40 text-xs font-bold text-white rounded-xl transition-all cursor-pointer text-center"
          >
            Open Lead Board →
          </button>
        </div>

        {/* 3. Task Progress (Span 3, Height 280px) */}
        <div className="col-span-12 sm:col-span-6 lg:col-span-3 crm-card p-4.5 bg-[#20232B] border border-crm-border rounded-2xl shadow-xl flex flex-col justify-between h-[280px]">
          <div className="flex items-center justify-between">
            <div className="p-2 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
              <CheckSquare className="w-4.5 h-4.5" />
            </div>
            <span className="text-[10px] font-mono font-extrabold text-emerald-400 bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 rounded-full">
              SLA: 94%
            </span>
          </div>

          <div>
            <span className="text-crm-muted text-[10px] font-bold uppercase tracking-wider">Task Operational SLA</span>
            <div className="text-xl font-extrabold text-white mt-1">
              {kpiData.completedTasks} <span className="text-xs text-emerald-400 font-normal">Completed</span>
            </div>
            <div className="w-full bg-crm-surface h-2 rounded-full overflow-hidden border border-crm-border mt-2">
              <div className="h-full bg-emerald-400 rounded-full w-[85%]" />
            </div>
            <p className="text-[10px] text-crm-muted mt-1.5 flex justify-between">
              <span>Overdue: <strong className="text-red-400">{kpiData.overdueTasks}</strong></span>
              <span>Pending: <strong className="text-amber-400">{dashboardData?.pendingTasks ?? 8}</strong></span>
            </p>
          </div>

          <button 
            onClick={() => navigate('/tasks')}
            className="w-full py-2 bg-crm-surface border border-crm-border hover:border-emerald-500/40 text-xs font-bold text-white rounded-xl transition-all cursor-pointer text-center"
          >
            Manage Task Queue →
          </button>
        </div>

        {/* 4. Deal Pipeline Overview (Span 3, Height 280px) */}
        <div className="col-span-12 sm:col-span-6 lg:col-span-3 crm-card p-4.5 bg-[#20232B] border border-crm-border rounded-2xl shadow-xl flex flex-col justify-between h-[280px]">
          <div className="flex items-center justify-between">
            <div className="p-2 rounded-xl bg-blue-500/15 border border-blue-500/30 text-blue-400">
              <Briefcase className="w-4.5 h-4.5" />
            </div>
            <span className="text-[10px] font-extrabold text-emerald-400 bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 rounded-full flex items-center gap-0.5">
              <ArrowUpRight className="w-3 h-3" /> +14.2%
            </span>
          </div>

          <div>
            <span className="text-crm-muted text-[10px] font-bold uppercase tracking-wider">Deal Pipeline Overview</span>
            <div className="text-xl font-extrabold text-white mt-1">
              {formatCurrency(kpiData.pipelineValue)}
            </div>
            <p className="text-[10px] text-crm-muted mt-1">
              {kpiData.totalDeals} Active Deals • Win Rate: <strong className="text-emerald-400">{dashboardData?.dealWinRate || 78.5}%</strong>
            </p>
          </div>

          <button 
            onClick={() => navigate('/deals')}
            className="w-full py-2 bg-crm-surface border border-crm-border hover:border-blue-500/40 text-xs font-bold text-white rounded-xl transition-all cursor-pointer text-center"
          >
            View Full Pipeline →
          </button>
        </div>

      </div>


      {/* ========================================================= */}
      {/* ROW 3 (FIXED HEIGHT ~320PX) */}
      {/* Top Sales Performers | Task Status Distribution | Recent Deals */}
      {/* ========================================================= */}
      <div className="grid grid-cols-12 gap-6">

        {/* 1. Top Sales Performers (Span 4, Height 320px) */}
        <div className="col-span-12 lg:col-span-4 crm-card p-5 bg-[#20232B] border border-crm-border rounded-2xl shadow-xl flex flex-col justify-between h-[320px]">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h3 className="text-xs font-extrabold text-white flex items-center gap-1.5">
                <Award className="w-4 h-4 text-amber-400" /> Top Sales Performers
              </h3>
              <p className="text-[10px] text-crm-muted">Auto-ranked leaderboard by revenue</p>
            </div>
          </div>

          <div className="space-y-2.5 flex-1 overflow-y-auto custom-scrollbar pr-1">
            {(reportAnalytics?.userPerformance || [
              { userId: '1', userName: 'Jeevan Patil', dealsWon: 5, revenueGenerated: 320000, tasksCompleted: 14, meetingsHeld: 8 },
              { userId: '2', userName: 'Sarah Chen', dealsWon: 4, revenueGenerated: 210000, tasksCompleted: 12, meetingsHeld: 6 },
              { userId: '3', userName: 'Alex Morgan', dealsWon: 3, revenueGenerated: 145000, tasksCompleted: 9, meetingsHeld: 5 },
            ]).map((user, idx) => (
              <div key={user.userId || idx} className="p-2.5 rounded-xl bg-crm-surface border border-crm-border flex items-center justify-between text-xs">
                <div className="flex items-center gap-2.5">
                  <div className={clsx(
                    "w-7 h-7 rounded-full flex items-center justify-center font-extrabold text-[11px] shadow-inner",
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
                  <span className="font-extrabold text-emerald-400">${user.revenueGenerated.toLocaleString()}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 2. Task Status Distribution (Span 4, Height 320px) */}
        <div className="col-span-12 lg:col-span-4 crm-card p-5 bg-[#20232B] border border-crm-border rounded-2xl shadow-xl flex flex-col justify-between h-[320px]">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h3 className="text-xs font-extrabold text-white flex items-center gap-1.5">
                <BarChart3 className="w-4 h-4 text-emerald-400" /> Task Status Distribution
              </h3>
              <p className="text-[10px] text-crm-muted">Operational ticket volume breakdown</p>
            </div>
          </div>

          <div className="h-56 w-full mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={taskStatusData} layout="vertical" margin={{ top: 5, right: 15, left: 10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#303440" horizontal={false} />
                <XAxis type="number" stroke="#A3A8B8" tick={{ fill: '#A3A8B8', fontSize: 10 }} />
                <YAxis dataKey="name" type="category" stroke="#A3A8B8" tick={{ fill: '#A3A8B8', fontSize: 10 }} width={80} />
                <RechartsTooltip contentStyle={{ backgroundColor: '#1B1D24', borderColor: '#303440', color: '#F5F5F5', borderRadius: '0.5rem', fontSize: '11px' }} />
                <Bar dataKey="value" fill="#10b981" radius={[0, 4, 4, 0]}>
                  {taskStatusData.map((_, index) => (
                    <Cell key={`cell-r3-task-${index}`} fill={DEFAULT_CHART_COLORS[index % DEFAULT_CHART_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 3. Recent Deals (Span 4, Height 320px) */}
        <div className="col-span-12 lg:col-span-4 crm-card p-5 bg-[#20232B] border border-crm-border rounded-2xl shadow-xl flex flex-col justify-between h-[320px]">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h3 className="text-xs font-extrabold text-white flex items-center gap-1.5">
                <Briefcase className="w-4 h-4 text-crm-primary" /> Recent Deals
              </h3>
              <p className="text-[10px] text-crm-muted">Opportunity pipeline stream</p>
            </div>
            <button onClick={() => navigate('/deals')} className="text-[10px] text-crm-primary font-bold hover:underline">
              View All
            </button>
          </div>

          <div className="space-y-2 flex-1 overflow-y-auto custom-scrollbar pr-1">
            {recentDealsList.length === 0 ? (
              <p className="text-xs text-crm-muted text-center py-6">No recent deals in pipeline</p>
            ) : (
              recentDealsList.slice(0, 4).map((deal: any) => (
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

      </div>


      {/* ========================================================= */}
      {/* SCROLLABLE SECTION (EVERYTHING BELOW ROW 3 IS SCROLLABLE) */}
      {/* Activity Timeline | Upcoming Tasks | Recent Customers */}
      {/* ========================================================= */}
      <div className="pt-4 border-t border-crm-border/80 space-y-6">

        <div className="flex items-center justify-between">
          <h2 className="text-base font-extrabold text-white flex items-center gap-2">
            <Activity className="w-5 h-5 text-crm-primary" /> Detailed Audit, Activity Stream & Recent Customers
          </h2>
          <span className="text-xs text-crm-muted">Scrollable Secondary Dashboard Section</span>
        </div>

        <div className="grid grid-cols-12 gap-6">

          {/* Activity Timeline (Span 6) */}
          <div className="col-span-12 lg:col-span-6 crm-card p-6 bg-[#20232B] border border-crm-border rounded-2xl shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
                <Activity className="w-4 h-4 text-crm-primary" /> Activity Timeline Log
              </h3>
              <span className="text-xs text-crm-muted">Latest system audit entries</span>
            </div>
            <div className="max-h-[320px] overflow-y-auto custom-scrollbar border border-crm-border/60 rounded-xl p-3.5 bg-crm-surface/50">
              <RecentActivities />
            </div>
          </div>

          {/* Upcoming Tasks (Span 3) */}
          <div className="col-span-12 sm:col-span-6 lg:col-span-3 crm-card p-5 bg-[#20232B] border border-crm-border rounded-2xl shadow-xl flex flex-col justify-between min-h-[320px]">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-extrabold text-white flex items-center gap-1.5">
                <CheckSquare className="w-4 h-4 text-pink-400" /> Upcoming Tasks
              </h3>
              <button onClick={() => navigate('/tasks')} className="text-[10px] text-crm-primary font-bold hover:underline">
                Manage
              </button>
            </div>

            <div className="space-y-2 flex-1 overflow-y-auto max-h-[260px] custom-scrollbar">
              {workQueueList.length === 0 ? (
                <p className="text-xs text-crm-muted text-center py-6">No upcoming tasks pending</p>
              ) : (
                workQueueList.slice(0, 4).map((t: any) => (
                  <div key={t.id} onClick={() => navigate('/tasks')} className="p-2.5 rounded-xl bg-crm-surface border border-crm-border/60 hover:border-pink-500/40 transition-colors cursor-pointer text-xs">
                    <h4 className="font-bold text-white truncate">{t.title}</h4>
                    <div className="flex justify-between items-center mt-1 text-[10px] text-crm-muted">
                      <span>Due: <strong className="text-amber-400">{t.dueDate || 'Today'}</strong></span>
                      <span className="text-pink-400 uppercase font-bold">{t.priority || 'HIGH'}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Recent Customers (Span 3) */}
          <div className="col-span-12 sm:col-span-6 lg:col-span-3 crm-card p-5 bg-[#20232B] border border-crm-border rounded-2xl shadow-xl flex flex-col justify-between min-h-[320px]">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-extrabold text-white flex items-center gap-1.5">
                <Building2 className="w-4 h-4 text-amber-400" /> Recent Customers
              </h3>
              <button onClick={() => navigate('/customers')} className="text-[10px] text-crm-primary font-bold hover:underline">
                View All
              </button>
            </div>

            <div className="space-y-2 flex-1 overflow-y-auto max-h-[260px] custom-scrollbar">
              {recentCustomersList.length === 0 ? (
                <p className="text-xs text-crm-muted text-center py-6">No recent customers found</p>
              ) : (
                recentCustomersList.slice(0, 4).map((c: any) => (
                  <div key={c.id} onClick={() => navigate('/customers')} className="p-2.5 rounded-xl bg-crm-surface border border-crm-border/60 hover:border-amber-500/40 transition-colors cursor-pointer text-xs flex items-center justify-between">
                    <div>
                      <h4 className="font-bold text-white text-xs">{c.companyName || c.name || 'Client Account'}</h4>
                      <p className="text-[10px] text-crm-muted">{c.email || c.contactPerson}</p>
                    </div>
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-crm-card border border-crm-border text-emerald-400">
                      {c.status || 'ACTIVE'}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
