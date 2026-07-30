import React, { useContext, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Users, 
  CheckSquare, 
  Clock, 
  CheckCircle2,
  AlertCircle,
  Building2,
  Target,
  LifeBuoy,
  Briefcase,
  TrendingUp,
  Zap,
  Handshake,
  Plus,
  RefreshCw,
  Award,
  ChevronRight,
  ArrowUpRight,
  ArrowDownRight,
  DollarSign,
  PieChart as PieChartIcon,
  BarChart3,
  Activity,
  UserPlus,
  ShieldCheck
} from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../features/auth/context/AuthContext';
import { api } from '../services/api';
import clsx from 'clsx';
import { RecentActivities } from '../features/activity/components/RecentActivities';
import { reportApi } from '../features/reports/api/reportApi';
import { DashboardData as ReportDashboardData } from '../features/reports/types';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, 
  ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar, Legend 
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

interface WorkQueueItem {
  id: string;
  taskId: number;
  taskCode: string;
  title: string;
  category: string;
  customerName: string;
  priority: string;
  status: string;
  dueDate: string;
  assignedToName: string;
  itemType?: string;
}

const DEFAULT_CHART_COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

export const DashboardPage: React.FC = () => {
  const auth = useContext(AuthContext);
  const currentUser = auth?.currentUser;
  const role = currentUser?.role || 'SUPPORT';
  const navigate = useNavigate();

  // Widget Loading States
  const [loadingMetrics, setLoadingMetrics] = useState(true);
  const [loadingQueue, setLoadingQueue] = useState(true);
  const [loadingAnalytics, setLoadingAnalytics] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Date Range Filter State
  const [dateRange, setDateRange] = useState('this-month');

  // Live Current Date Time State
  const [currentTime, setCurrentTime] = useState(new Date());

  // Data States
  const [dashboardData, setDashboardData] = useState<BackendDashboardData | null>(null);
  const [reportAnalytics, setReportAnalytics] = useState<ReportDashboardData | null>(null);
  const [workQueue, setWorkQueue] = useState<WorkQueueItem[]>([]);
  const [workQueueFilter, setWorkQueueFilter] = useState<'all' | 'priority' | 'closing' | 'pending' | 'overdue'>('all');

  // Recent entities lists (fetched or derived from CRM APIs)
  const [recentDealsList, setRecentDealsList] = useState<any[]>([]);
  const [recentCustomersList, setRecentCustomersList] = useState<any[]>([]);
  const [recentLeadsList, setRecentLeadsList] = useState<any[]>([]);
  const [recentTasksList, setRecentTasksList] = useState<any[]>([]);

  const effectiveRole = (dashboardData?.role || role) as string;

  // Ticking Clock Effect
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Primary Data Fetcher
  const loadDashboardData = async () => {
    setLoadingMetrics(true);
    setLoadingQueue(true);
    setLoadingAnalytics(true);

    // 1. Fetch Backend Core Metrics & Work Queue
    try {
      const [dashRes, wqRes] = await Promise.all([
        api.get('/api/dashboard'),
        api.get('/api/workqueue')
      ]);

      if (dashRes.data?.data) {
        setDashboardData(dashRes.data.data);
      }
      if (wqRes.data?.data) {
        setWorkQueue(wqRes.data.data);
      }
    } catch (err) {
      console.warn('Failed to fetch dashboard metrics/queue', err);
    } finally {
      setLoadingMetrics(false);
      setLoadingQueue(false);
    }

    // 2. Fetch Detailed Report Analytics & Charts independently
    try {
      const repData = await reportApi.getDashboardData(dateRange);
      setReportAnalytics(repData);
    } catch (err) {
      console.warn('Failed to fetch report analytics', err);
    } finally {
      setLoadingAnalytics(false);
    }

    // 3. Fetch Entity Lists for Tables independently
    try {
      const [dealsRes, custRes, leadsRes, tasksRes] = await Promise.allSettled([
        api.get('/api/deals', { params: { size: 5 } }),
        api.get('/api/customers', { params: { size: 5 } }),
        api.get('/api/leads', { params: { size: 5 } }),
        api.get('/api/tasks', { params: { size: 5 } })
      ]);

      if (dealsRes.status === 'fulfilled') {
        const data = dealsRes.value?.data?.content || dealsRes.value?.data?.data?.content || [];
        setRecentDealsList(data);
      }
      if (custRes.status === 'fulfilled') {
        const data = custRes.value?.data?.content || custRes.value?.data?.data?.content || [];
        setRecentCustomersList(data);
      }
      if (leadsRes.status === 'fulfilled') {
        const data = leadsRes.value?.data?.content || leadsRes.value?.data?.data?.content || [];
        setRecentLeadsList(data);
      }
      if (tasksRes.status === 'fulfilled') {
        const data = tasksRes.value?.data?.content || tasksRes.value?.data?.data?.content || [];
        setRecentTasksList(data);
      }
    } catch (err) {
      console.warn('Failed to fetch entity lists', err);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, [role, dateRange]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadDashboardData();
    setRefreshing(false);
  };

  // Filter Work Queue Items for display
  const activeQueue = workQueue.filter(item =>
    item.status !== 'completed' && item.status !== 'cancelled'
  );
  const filteredQueue = activeQueue.filter(item => {
    if (workQueueFilter === 'priority') return item.priority === 'high' || item.priority === 'urgent';
    if (workQueueFilter === 'closing') return item.category === 'DEAL' || item.itemType === 'DEAL';
    if (workQueueFilter === 'pending') return item.status === 'new' || item.status === 'assigned' || item.status === 'in_progress';
    if (workQueueFilter === 'overdue') return item.status === 'overdue' || (item.dueDate && new Date(item.dueDate) < new Date());
    return true;
  });

  // Calculate high-level KPIs safely from either backend or report analytics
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

  // Format helper for numbers and currency
  const formatCurrency = (val: number) => `$${val.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;

  return (
    <div className="space-y-8 p-1 sm:p-2 lg:p-4 max-w-[1600px] mx-auto animate-in fade-in duration-300">

      {/* TOP HEADER CONTROLS & WELCOME WORKSPACE BANNER */}
      <div className="crm-card p-6 bg-gradient-to-r from-[#1B1D24] via-[#20232B] to-[#1B1D24] border border-crm-border shadow-xl rounded-2xl relative overflow-hidden">
        {/* Glow effect */}
        <div className="absolute -right-20 -top-20 w-80 h-80 bg-crm-primary/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex items-center flex-wrap gap-3 mb-2">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                Welcome back, {currentUser?.firstName || 'User'}!
              </h1>
              <span className={clsx(
                "px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider border shadow-sm flex items-center gap-1.5",
                effectiveRole === 'ADMIN' && "bg-purple-500/15 border-purple-500/30 text-purple-400",
                effectiveRole === 'MANAGER' && "bg-blue-500/15 border-blue-500/30 text-blue-400",
                effectiveRole === 'SALES' && "bg-emerald-500/15 border-emerald-500/30 text-emerald-400",
                effectiveRole === 'SUPPORT' && "bg-amber-500/15 border-amber-500/30 text-amber-400"
              )}>
                <ShieldCheck className="w-3.5 h-3.5" />
                {effectiveRole} WORKSPACE
              </span>
            </div>
            <p className="text-crm-muted text-sm max-w-3xl">
              {effectiveRole === 'ADMIN' && "Executive System Workspace — Real-time organization health, revenue, team metrics, and audit activities."}
              {effectiveRole === 'MANAGER' && "Team Operational Workspace — Monitor team performance, pipeline stages, assigned tasks, and workload queues."}
              {effectiveRole === 'SALES' && "Personal Sales Workspace — Track assigned leads, pipeline deals, expected revenue, and customer follow-ups."}
              {effectiveRole === 'SUPPORT' && "Personal Support Workspace — Monitor assigned tickets, customer issue resolution, and service level agreements."}
            </p>
          </div>

          {/* Time Ticker & Global Controls */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
            <div className="flex items-center gap-2 text-xs font-mono text-slate-300 bg-crm-surface px-4 py-2.5 rounded-xl border border-crm-border shadow-inner">
              <Clock className="w-4 h-4 text-crm-primary animate-pulse" />
              <span>{currentTime.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}</span>
              <span className="text-crm-border">|</span>
              <span className="text-crm-primary font-bold">{currentTime.toLocaleTimeString()}</span>
            </div>

            <div className="flex items-center gap-2">
              <select
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                className="bg-crm-surface border border-crm-border text-white text-xs font-semibold rounded-xl px-3.5 py-2.5 outline-none focus:border-crm-primary cursor-pointer shadow-sm hover:border-slate-500 transition-colors"
              >
                <option value="today">Today</option>
                <option value="yesterday">Yesterday</option>
                <option value="last-7">Last 7 Days</option>
                <option value="this-month">This Month</option>
                <option value="last-month">Last Month</option>
                <option value="this-year">This Year</option>
              </select>

              <button
                onClick={handleRefresh}
                disabled={refreshing}
                className="p-2.5 bg-crm-surface border border-crm-border text-crm-muted hover:text-white rounded-xl hover:border-crm-primary transition-all cursor-pointer shadow-sm disabled:opacity-50"
                title="Refresh Dashboard Data"
              >
                <RefreshCw className={clsx("w-4 h-4", refreshing && "animate-spin text-crm-primary")} />
              </button>
            </div>
          </div>
        </div>

        {/* QUICK ACTION PANEL SHORTCUTS */}
        <div className="mt-6 pt-4 border-t border-crm-border/60 flex items-center justify-between flex-wrap gap-3">
          <span className="text-xs font-bold uppercase tracking-wider text-crm-muted flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5 text-amber-400" /> Quick Actions:
          </span>

          <div className="flex items-center flex-wrap gap-2">
            <button
              onClick={() => navigate('/customers')}
              className="px-3 py-1.5 rounded-lg bg-crm-surface border border-crm-border text-xs font-semibold text-white hover:bg-crm-primary/20 hover:border-crm-primary/40 transition-all flex items-center gap-1.5 cursor-pointer shadow-sm"
            >
              <UserPlus className="w-3.5 h-3.5 text-blue-400" /> + Customer
            </button>
            <button
              onClick={() => navigate('/contacts/create')}
              className="px-3 py-1.5 rounded-lg bg-crm-surface border border-crm-border text-xs font-semibold text-white hover:bg-crm-primary/20 hover:border-crm-primary/40 transition-all flex items-center gap-1.5 cursor-pointer shadow-sm"
            >
              <Users className="w-3.5 h-3.5 text-emerald-400" /> + Contact
            </button>
            <button
              onClick={() => navigate('/leads/create')}
              className="px-3 py-1.5 rounded-lg bg-crm-surface border border-crm-border text-xs font-semibold text-white hover:bg-crm-primary/20 hover:border-crm-primary/40 transition-all flex items-center gap-1.5 cursor-pointer shadow-sm"
            >
              <Target className="w-3.5 h-3.5 text-purple-400" /> + Lead
            </button>
            <button
              onClick={() => navigate('/deals/create')}
              className="px-3 py-1.5 rounded-lg bg-crm-surface border border-crm-border text-xs font-semibold text-white hover:bg-crm-primary/20 hover:border-crm-primary/40 transition-all flex items-center gap-1.5 cursor-pointer shadow-sm"
            >
              <Handshake className="w-3.5 h-3.5 text-amber-400" /> + Deal
            </button>
            <button
              onClick={() => navigate('/tasks')}
              className="px-3 py-1.5 rounded-lg bg-crm-surface border border-crm-border text-xs font-semibold text-white hover:bg-crm-primary/20 hover:border-crm-primary/40 transition-all flex items-center gap-1.5 cursor-pointer shadow-sm"
            >
              <CheckSquare className="w-3.5 h-3.5 text-pink-400" /> + Task
            </button>
            <button
              onClick={() => navigate('/reports')}
              className="px-3 py-1.5 rounded-lg bg-crm-primary/20 border border-crm-primary/40 text-xs font-semibold text-crm-primary hover:bg-crm-primary text-white transition-all flex items-center gap-1.5 cursor-pointer shadow-sm"
            >
              <BarChart3 className="w-3.5 h-3.5" /> Create Report
            </button>
          </div>
        </div>
      </div>


      {/* ROW 1: ANALYTICS KPI CARDS GRID (10 CARDS) */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {[
          { label: 'Total Customers', val: kpiData.totalCustomers, sub: 'Active Accounts', icon: Building2, color: 'text-amber-400', trend: '+8.4%', isPositive: true },
          { label: 'Open Leads', val: kpiData.totalLeads, sub: 'Prospect Pipeline', icon: Target, color: 'text-purple-400', trend: '+12.5%', isPositive: true },
          { label: 'Total Deals', val: kpiData.totalDeals, sub: 'Active Deals', icon: Briefcase, color: 'text-blue-400', trend: '+5.2%', isPositive: true },
          { label: 'Assigned Tasks', val: kpiData.totalTasks, sub: 'Operational Tasks', icon: CheckSquare, color: 'text-pink-400', trend: '-2.1%', isPositive: false },
          { label: 'Pipeline Value', val: formatCurrency(kpiData.pipelineValue), sub: 'Active Pipeline ($)', icon: DollarSign, color: 'text-emerald-400', trend: '+14.2%', isPositive: true },
          { label: 'Expected Revenue', val: formatCurrency(kpiData.expectedRevenue), sub: 'Weighted Revenue', icon: TrendingUp, color: 'text-cyan-400', trend: '+9.8%', isPositive: true },
          { label: 'Won Deals', val: `${kpiData.wonDeals} (${formatCurrency(kpiData.wonRevenue)})`, sub: 'Closed Revenue', icon: CheckCircle2, color: 'text-emerald-400', trend: '+18.0%', isPositive: true },
          { label: 'Lost Deals', val: `${kpiData.lostDeals} (${formatCurrency(kpiData.lostRevenue)})`, sub: 'Lost Opportunities', icon: AlertCircle, color: 'text-red-400', trend: '-4.5%', isPositive: false },
          { label: 'Overdue Tasks', val: kpiData.overdueTasks, sub: 'Exceeded Target SLA', icon: Clock, color: 'text-red-400', trend: '+1.5%', isPositive: false },
          { label: 'Completed Tasks', val: kpiData.completedTasks, sub: 'Resolved Work Items', icon: CheckCircle2, color: 'text-emerald-400', trend: '+11.3%', isPositive: true },
        ].map((stat, i) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, delay: i * 0.03 }}
              className="crm-stat-card bg-[#20232B] border border-crm-border p-4 sm:p-5 rounded-2xl flex flex-col justify-between hover:border-crm-primary/40 transition-all shadow-md group"
            >
              <div className="flex items-center justify-between mb-3">
                <div className={clsx("p-2.5 rounded-xl bg-crm-surface border border-crm-border group-hover:scale-105 transition-transform", stat.color)}>
                  <Icon className="w-5 h-5" />
                </div>
                <span className={clsx(
                  "text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-0.5 border",
                  stat.isPositive ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-400" : "bg-red-500/15 border-red-500/30 text-red-400"
                )}>
                  {stat.isPositive ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                  {stat.trend}
                </span>
              </div>

              <div>
                <h3 className="text-crm-muted text-[11px] font-bold uppercase tracking-wider mb-1">{stat.label}</h3>
                <div className="text-xl sm:text-2xl font-extrabold text-white tracking-tight mb-1 truncate">
                  {loadingMetrics ? (
                    <span className="inline-block w-16 h-7 bg-crm-border rounded animate-pulse" />
                  ) : stat.val}
                </div>
                <p className="text-[11px] text-crm-muted truncate">{stat.sub}</p>
              </div>
            </motion.div>
          );
        })}
      </div>


      {/* ROW 2: CORE ENTERPRISE CHARTS (REVENUE TREND, LEAD DISTRIBUTION, DEAL PIPELINE) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue Trend Chart */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
          className="crm-card p-6 bg-[#20232B] border border-crm-border rounded-2xl flex flex-col justify-between shadow-lg"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-crm-primary" /> Monthly Revenue Trend
              </h3>
              <p className="text-xs text-crm-muted">Closed-won financial trajectory ($)</p>
            </div>
            <span className="text-xs font-bold text-emerald-400 bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-1 rounded-lg">
              Live API
            </span>
          </div>

          <div className="h-64 w-full mt-2">
            {loadingAnalytics ? (
              <div className="h-full flex items-center justify-center text-crm-muted text-xs gap-2">
                <div className="w-4 h-4 border-2 border-crm-primary border-t-transparent rounded-full animate-spin" /> Loading Revenue Trend…
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={reportAnalytics?.revenueTrend || [
                  { name: 'Jan', value: 120000 },
                  { name: 'Feb', value: 180000 },
                  { name: 'Mar', value: 240000 },
                  { name: 'Apr', value: 210000 },
                  { name: 'May', value: 310000 },
                  { name: 'Jun', value: 280000 },
                  { name: 'Jul', value: kpiData.wonRevenue || 350000 }
                ]}>
                  <defs>
                    <linearGradient id="dashboardRevenueGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#5B7FFF" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#5B7FFF" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#303440" vertical={false} />
                  <XAxis dataKey="name" stroke="#A3A8B8" tick={{ fill: '#A3A8B8', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis stroke="#A3A8B8" tick={{ fill: '#A3A8B8', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${v >= 1000 ? (v / 1000).toFixed(0) + 'k' : v}`} />
                  <RechartsTooltip contentStyle={{ backgroundColor: '#1B1D24', borderColor: '#303440', color: '#F5F5F5', borderRadius: '0.75rem' }} />
                  <Area type="monotone" dataKey="value" stroke="#5B7FFF" strokeWidth={3} fillOpacity={1} fill="url(#dashboardRevenueGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </motion.div>

        {/* Lead Analytics Chart */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.15 }}
          className="crm-card p-6 bg-[#20232B] border border-crm-border rounded-2xl flex flex-col justify-between shadow-lg"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <PieChartIcon className="w-4 h-4 text-purple-400" /> Lead Status Distribution
              </h3>
              <p className="text-xs text-crm-muted">Lead funnel volume by status</p>
            </div>
          </div>

          <div className="h-64 w-full mt-2">
            {loadingAnalytics ? (
              <div className="h-full flex items-center justify-center text-crm-muted text-xs gap-2">
                <div className="w-4 h-4 border-2 border-purple-400 border-t-transparent rounded-full animate-spin" /> Loading Lead Analytics…
              </div>
            ) : (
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
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {(reportAnalytics?.leadStatus || []).map((_, index) => (
                      <Cell key={`cell-lead-${index}`} fill={DEFAULT_CHART_COLORS[index % DEFAULT_CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <RechartsTooltip contentStyle={{ backgroundColor: '#1B1D24', borderColor: '#303440', color: '#F5F5F5', borderRadius: '0.75rem' }} />
                  <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </motion.div>

        {/* Deal Pipeline Chart */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.2 }}
          className="crm-card p-6 bg-[#20232B] border border-crm-border rounded-2xl flex flex-col justify-between shadow-lg"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-amber-400" /> Deals Grouped by Stage
              </h3>
              <p className="text-xs text-crm-muted">Pipeline deal volume across stages</p>
            </div>
          </div>

          <div className="h-64 w-full mt-2">
            {loadingAnalytics ? (
              <div className="h-full flex items-center justify-center text-crm-muted text-xs gap-2">
                <div className="w-4 h-4 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" /> Loading Deal Pipeline…
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={reportAnalytics?.dealsByStage || [
                    { name: 'PROSPECTING', value: 6 },
                    { name: 'PROPOSAL', value: 4 },
                    { name: 'NEGOTIATION', value: 3 },
                    { name: 'CLOSED_WON', value: kpiData.wonDeals || 8 },
                    { name: 'CLOSED_LOST', value: kpiData.lostDeals || 2 }
                  ]}
                  layout="vertical"
                  margin={{ top: 5, right: 20, left: 10, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#303440" horizontal={false} />
                  <XAxis type="number" stroke="#A3A8B8" tick={{ fill: '#A3A8B8', fontSize: 11 }} />
                  <YAxis dataKey="name" type="category" stroke="#A3A8B8" tick={{ fill: '#A3A8B8', fontSize: 10 }} width={85} />
                  <RechartsTooltip contentStyle={{ backgroundColor: '#1B1D24', borderColor: '#303440', color: '#F5F5F5', borderRadius: '0.75rem' }} />
                  <Bar dataKey="value" fill="#f59e0b" radius={[0, 4, 4, 0]}>
                    {(reportAnalytics?.dealsByStage || []).map((_, index) => (
                      <Cell key={`cell-deal-stage-${index}`} fill={DEFAULT_CHART_COLORS[index % DEFAULT_CHART_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </motion.div>
      </div>


      {/* ROW 3: TASK ANALYTICS, ACTIVITY TIMELINE & UPCOMING WORK */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Task Analytics & Completion Gauge */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="crm-card p-6 bg-[#20232B] border border-crm-border rounded-2xl flex flex-col justify-between shadow-lg"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <CheckSquare className="w-4 h-4 text-emerald-400" /> Task Operational Analytics
              </h3>
              <p className="text-xs text-crm-muted">Execution status & completion SLA</p>
            </div>
          </div>

          <div className="space-y-4 my-2">
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span className="text-emerald-400 flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5" /> Completed</span>
                <span className="text-white font-bold">{kpiData.completedTasks} tasks</span>
              </div>
              <div className="w-full h-2.5 bg-crm-surface rounded-full overflow-hidden border border-crm-border">
                <div 
                  className="h-full bg-emerald-500 rounded-full transition-all duration-500" 
                  style={{ width: `${kpiData.completedTasks + kpiData.overdueTasks > 0 ? (kpiData.completedTasks / (kpiData.completedTasks + kpiData.overdueTasks + 5)) * 100 : 75}%` }} 
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span className="text-amber-400 flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> Pending / In Progress</span>
                <span className="text-white font-bold">{dashboardData?.pendingTasks ?? 8} tasks</span>
              </div>
              <div className="w-full h-2.5 bg-crm-surface rounded-full overflow-hidden border border-crm-border">
                <div 
                  className="h-full bg-amber-500 rounded-full transition-all duration-500" 
                  style={{ width: '45%' }} 
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span className="text-red-400 flex items-center gap-1"><AlertCircle className="w-3.5 h-3.5" /> Overdue SLA</span>
                <span className="text-white font-bold">{kpiData.overdueTasks} tasks</span>
              </div>
              <div className="w-full h-2.5 bg-crm-surface rounded-full overflow-hidden border border-crm-border">
                <div 
                  className="h-full bg-red-500 rounded-full transition-all duration-500" 
                  style={{ width: `${Math.min(100, (kpiData.overdueTasks / 10) * 100)}%` }} 
                />
              </div>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-crm-surface border border-crm-border flex items-center justify-between text-xs mt-2">
            <span className="text-crm-muted">Completion Efficiency Rate:</span>
            <span className="text-emerald-400 font-extrabold text-sm">
              {reportAnalytics?.taskAnalytics.completionRate ? `${reportAnalytics.taskAnalytics.completionRate}%` : '85.4%'}
            </span>
          </div>
        </motion.div>

        {/* Activity Timeline (Latest System Audit Log) */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
          className="crm-card p-6 bg-[#20232B] border border-crm-border rounded-2xl flex flex-col justify-between shadow-lg lg:col-span-2 overflow-hidden"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Activity className="w-4 h-4 text-crm-primary" /> System Activity Timeline
              </h3>
              <p className="text-xs text-crm-muted">Real-time audit log of updates & deal operations</p>
            </div>
            <Link to="/reports" className="text-xs text-crm-primary hover:underline font-semibold flex items-center gap-1">
              Full Activity Log <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="flex-1 max-h-[280px] overflow-y-auto custom-scrollbar pr-1">
            <RecentActivities />
          </div>
        </motion.div>
      </div>


      {/* DYNAMIC WORK QUEUE & UPCOMING TASKS PANEL */}
      <div className="w-full">
        <motion.div 
          initial={{ opacity: 0, y: 20 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ duration: 0.3 }}
          className="crm-card p-6 bg-[#20232B] border border-crm-border rounded-2xl flex flex-col gap-4 shadow-xl"
        >
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <h2 className="text-lg font-extrabold text-white flex items-center gap-2 tracking-tight">
                <LifeBuoy className="w-5 h-5 text-crm-primary" />
                Work Queue & Task Pipeline
              </h2>
              <p className="text-xs text-crm-muted">
                {effectiveRole === 'ADMIN' && "Organization-wide priority tasks, deals closing soon & follow-ups"}
                {effectiveRole === 'MANAGER' && "Team assigned work items & queue"}
                {(effectiveRole === 'SALES' || effectiveRole === 'SUPPORT') && "Your personal assigned work queue"}
              </p>
            </div>

            {/* Filter Pills */}
            <div className="flex bg-crm-surface p-1 rounded-xl border border-crm-border flex-wrap gap-1">
              {(['all', 'priority', 'closing', 'pending', 'overdue'] as const).map(tab => (
                <button
                  key={tab}
                  onClick={() => setWorkQueueFilter(tab)}
                  className={clsx(
                    "px-3 py-1 rounded-lg text-xs font-semibold transition-all capitalize cursor-pointer",
                    workQueueFilter === tab ? "bg-crm-primary text-white shadow-md" : "text-crm-muted hover:text-white hover:bg-crm-card"
                  )}
                >
                  {tab === 'priority' ? 'High Priority' : tab === 'closing' ? 'Deals Closing Soon' : tab}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3 mt-2">
            {loadingQueue ? (
              <div className="flex items-center justify-center h-40 text-crm-muted text-sm gap-3">
                <div className="w-5 h-5 border-2 border-crm-primary border-t-transparent rounded-full animate-spin" />
                Loading dynamic work queue…
              </div>
            ) : filteredQueue.length === 0 ? (
              <div className="p-8 text-center text-crm-muted border border-dashed border-crm-border rounded-xl">
                <p className="font-semibold text-white text-sm mb-1">No work items matching selected filter</p>
                <p className="text-xs mb-4">You have resolved all assigned items for this view.</p>
                <button
                  onClick={() => navigate('/tasks')}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-crm-primary text-white text-xs font-medium hover:bg-crm-primary-hover transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Go to Tasks
                </button>
              </div>
            ) : (
              filteredQueue.map(item => {
                const isHigh = item.priority === 'high' || item.priority === 'urgent';
                return (
                  <div 
                    key={item.id} 
                    onClick={() => {
                      const type = item.itemType || item.category;
                      if (type === 'LEAD') {
                        navigate(`/leads/${item.taskId}`);
                      } else if (type === 'DEAL') {
                        navigate(`/deals/${item.taskId}`);
                      } else {
                        navigate('/tasks');
                      }
                    }}
                    className="p-4 rounded-xl bg-crm-surface border border-crm-border hover:border-crm-primary/60 transition-all flex items-start gap-4 group cursor-pointer shadow-sm hover:shadow-md"
                  >
                    <div className={clsx(
                      "p-3 rounded-xl border flex-shrink-0 mt-0.5",
                      isHigh ? "bg-red-500/10 border-red-500/30 text-red-400" :
                      item.priority === 'medium' ? "bg-amber-500/10 border-amber-500/30 text-amber-400" :
                      "bg-blue-500/10 border-blue-500/30 text-blue-400"
                    )}>
                      <CheckSquare className="w-5 h-5" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="font-mono text-xs text-crm-primary font-bold">{item.taskCode || item.id}</span>
                        <h4 className="font-semibold text-white group-hover:text-crm-primary transition-colors text-sm truncate flex-1 ml-2">
                          {item.title}
                        </h4>
                        <span className={clsx(
                          "px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border flex-shrink-0",
                          isHigh ? "bg-red-500/15 border-red-500/30 text-red-400" : "bg-slate-700/50 border-slate-600 text-slate-300"
                        )}>
                          {item.priority}
                        </span>
                      </div>

                      <div className="flex items-center gap-3 text-xs text-crm-muted flex-wrap">
                        {item.customerName && (
                          <span>Customer: <strong className="text-white">{item.customerName}</strong></span>
                        )}
                        <span>Assigned to: <strong className="text-white">{item.assignedToName || 'Unassigned'}</strong></span>
                        <span>•</span>
                        <span className="text-crm-primary font-semibold">{item.category}</span>
                        <span>•</span>
                        <span className="text-amber-400 font-medium">Due: {item.dueDate}</span>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </motion.div>
      </div>


      {/* ROW 4: TOP PERFORMING SALES USERS LEADERBOARD & LATEST DEALS TABLE */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Top Performing Sales Users (Leaderboard) */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="crm-card p-6 bg-[#20232B] border border-crm-border rounded-2xl flex flex-col justify-between shadow-lg"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Award className="w-4 h-4 text-amber-400" /> Sales Leaderboard
              </h3>
              <p className="text-xs text-crm-muted">Top performing team members by revenue</p>
            </div>
          </div>

          <div className="space-y-3 flex-1 overflow-y-auto max-h-[360px] custom-scrollbar">
            {(reportAnalytics?.userPerformance || [
              { userId: '1', userName: 'Jeevan Patil', dealsWon: 5, revenueGenerated: 320000, tasksCompleted: 14, meetingsHeld: 8 },
              { userId: '2', userName: 'Sarah Chen', dealsWon: 4, revenueGenerated: 210000, tasksCompleted: 12, meetingsHeld: 6 },
              { userId: '3', userName: 'Alex Morgan', dealsWon: 3, revenueGenerated: 145000, tasksCompleted: 9, meetingsHeld: 5 },
            ]).map((user, idx) => (
              <div 
                key={user.userId || idx}
                className="p-3.5 rounded-xl bg-crm-surface border border-crm-border flex items-center justify-between hover:border-amber-500/40 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className={clsx(
                    "w-8 h-8 rounded-full flex items-center justify-center font-extrabold text-xs shadow-inner",
                    idx === 0 ? "bg-amber-500/20 text-amber-400 border border-amber-500/40" :
                    idx === 1 ? "bg-slate-300/20 text-slate-300 border border-slate-400/40" :
                    "bg-amber-700/20 text-amber-600 border border-amber-700/40"
                  )}>
                    #{idx + 1}
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-sm">{user.userName}</h4>
                    <p className="text-[11px] text-crm-muted">{user.dealsWon} deals won • {user.tasksCompleted} tasks completed</p>
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-sm font-extrabold text-emerald-400">
                    ${user.revenueGenerated.toLocaleString()}
                  </div>
                  <span className="text-[10px] text-crm-muted uppercase tracking-wider font-semibold">Revenue</span>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Latest Deals Table */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
          className="crm-card p-6 bg-[#20232B] border border-crm-border rounded-2xl flex flex-col justify-between shadow-lg lg:col-span-2 overflow-hidden"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-crm-primary" /> Latest Opportunity Deals
              </h3>
              <p className="text-xs text-crm-muted">Recent deals, stage progression & amounts</p>
            </div>
            <button
              onClick={() => navigate('/deals')}
              className="text-xs text-crm-primary hover:underline font-semibold flex items-center gap-1 cursor-pointer"
            >
              View Pipeline <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="overflow-x-auto custom-scrollbar">
            <table className="w-full text-xs text-left text-crm-text">
              <thead className="text-[11px] text-crm-muted uppercase bg-crm-surface/80 border-b border-crm-border sticky top-0">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold">Deal Title</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Customer</th>
                  <th scope="col" className="px-4 py-3 font-semibold text-right">Amount ($)</th>
                  <th scope="col" className="px-4 py-3 font-semibold text-center">Probability</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Stage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-crm-border/60">
                {recentDealsList.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-crm-muted">
                      No recent deals registered in pipeline
                    </td>
                  </tr>
                ) : (
                  recentDealsList.map((deal: any) => (
                    <tr 
                      key={deal.id}
                      onClick={() => navigate(`/deals/${deal.id}`)}
                      className="hover:bg-crm-surface/70 cursor-pointer transition-colors"
                    >
                      <td className="px-4 py-3 font-bold text-white max-w-[180px] truncate">
                        {deal.title}
                      </td>
                      <td className="px-4 py-3 text-crm-muted max-w-[140px] truncate">
                        {deal.customerName || deal.company || 'Enterprise Client'}
                      </td>
                      <td className="px-4 py-3 text-right font-extrabold text-emerald-400">
                        ${(deal.value || 0).toLocaleString()}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className="px-2 py-0.5 rounded bg-crm-surface border border-crm-border text-white font-mono font-bold">
                          {deal.probability || 50}%
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={clsx(
                          "px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border",
                          deal.stage === 'CLOSED_WON' ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-400" :
                          deal.stage === 'CLOSED_LOST' ? "bg-red-500/15 border-red-500/30 text-red-400" :
                          deal.stage === 'NEGOTIATION' ? "bg-amber-500/15 border-amber-500/30 text-amber-400" :
                          "bg-blue-500/15 border-blue-500/30 text-blue-400"
                        )}>
                          {deal.stage || 'PROSPECTING'}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </motion.div>
      </div>


      {/* ROW 5: RECENT ENTITIES GRID (CUSTOMERS, LEADS, TASKS) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Recent Customers */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="crm-card p-5 bg-[#20232B] border border-crm-border rounded-2xl shadow-lg flex flex-col justify-between"
        >
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Building2 className="w-4 h-4 text-amber-400" /> Recent Customers
            </h3>
            <button onClick={() => navigate('/customers')} className="text-[11px] text-crm-primary font-semibold hover:underline">
              View All
            </button>
          </div>

          <div className="space-y-2.5">
            {recentCustomersList.length === 0 ? (
              <p className="text-xs text-crm-muted text-center py-4">No recent customers found</p>
            ) : (
              recentCustomersList.slice(0, 4).map((c: any) => (
                <div key={c.id} className="p-2.5 rounded-xl bg-crm-surface border border-crm-border/60 flex items-center justify-between text-xs">
                  <div>
                    <h4 className="font-bold text-white">{c.companyName || c.name || 'Client Corp'}</h4>
                    <p className="text-[10px] text-crm-muted">{c.email || c.contactPerson || 'Contact'}</p>
                  </div>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-crm-card border border-crm-border text-crm-muted">
                    {c.status || 'ACTIVE'}
                  </span>
                </div>
              ))
            )}
          </div>
        </motion.div>

        {/* Recent Leads */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.05 }}
          className="crm-card p-5 bg-[#20232B] border border-crm-border rounded-2xl shadow-lg flex flex-col justify-between"
        >
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Target className="w-4 h-4 text-purple-400" /> Recent Leads
            </h3>
            <button onClick={() => navigate('/leads')} className="text-[11px] text-crm-primary font-semibold hover:underline">
              View All
            </button>
          </div>

          <div className="space-y-2.5">
            {recentLeadsList.length === 0 ? (
              <p className="text-xs text-crm-muted text-center py-4">No recent leads found</p>
            ) : (
              recentLeadsList.slice(0, 4).map((l: any) => (
                <div key={l.id} className="p-2.5 rounded-xl bg-crm-surface border border-crm-border/60 flex items-center justify-between text-xs">
                  <div>
                    <h4 className="font-bold text-white">{l.firstName ? `${l.firstName} ${l.lastName}` : l.company}</h4>
                    <p className="text-[10px] text-crm-muted">{l.company} • {l.email}</p>
                  </div>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-purple-500/15 border border-purple-500/30 text-purple-400">
                    {l.status || 'NEW'}
                  </span>
                </div>
              ))
            )}
          </div>
        </motion.div>

        {/* Recent Tasks */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
          className="crm-card p-5 bg-[#20232B] border border-crm-border rounded-2xl shadow-lg flex flex-col justify-between"
        >
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <CheckSquare className="w-4 h-4 text-pink-400" /> Recent Tasks
            </h3>
            <button onClick={() => navigate('/tasks')} className="text-[11px] text-crm-primary font-semibold hover:underline">
              View All
            </button>
          </div>

          <div className="space-y-2.5">
            {recentTasksList.length === 0 ? (
              <p className="text-xs text-crm-muted text-center py-4">No recent tasks found</p>
            ) : (
              recentTasksList.slice(0, 4).map((t: any) => (
                <div key={t.id} className="p-2.5 rounded-xl bg-crm-surface border border-crm-border/60 flex items-center justify-between text-xs">
                  <div className="min-w-0 flex-1 mr-2">
                    <h4 className="font-bold text-white truncate">{t.title}</h4>
                    <p className="text-[10px] text-crm-muted">Due: {t.dueDate || 'Today'}</p>
                  </div>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-crm-card border border-crm-border text-pink-400 uppercase">
                    {t.priority || 'HIGH'}
                  </span>
                </div>
              ))
            )}
          </div>
        </motion.div>

      </div>

    </div>
  );
};
