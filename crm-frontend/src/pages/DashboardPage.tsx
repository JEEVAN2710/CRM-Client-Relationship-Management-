import React, { useContext, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Users, 
  UserCheck, 
  CheckSquare, 
  Clock, 
  CheckCircle2,
  AlertCircle,
  Building2,
  Target,
  LifeBuoy,
  Calendar,
  Briefcase,
  TrendingUp,
  Zap,
  Handshake,
  Percent,
  Plus
} from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../features/auth/context/AuthContext';
import { api } from '../services/api';
import clsx from 'clsx';
import { RecentActivities } from '../features/activity/components/RecentActivities';

interface DashboardData {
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

export const DashboardPage: React.FC = () => {
  const auth = useContext(AuthContext);
  const currentUser = auth?.currentUser;
  // Use local role for UI chrome; dashboardData.role (server-verified) drives the stat cards
  const role = currentUser?.role || 'SUPPORT';
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [workQueue, setWorkQueue] = useState<WorkQueueItem[]>([]);
  const [workQueueFilter, setWorkQueueFilter] = useState<'all' | 'priority' | 'pending'>('all');

  // The card-rendering role comes from the backend response — not from localStorage.
  // This prevents stale cache from showing wrong stats if the user's role changes.
  const effectiveRole = (dashboardData?.role || role) as string;

  useEffect(() => {
    const fetchDashboardAndWorkQueue = async () => {
      setLoading(true);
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
        console.warn('Failed to fetch dashboard data', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardAndWorkQueue();
  }, [role]);

  // Filter Work Queue Items for display
  // Always exclude completed/cancelled from the work queue list; apply additional filter on top
  const activeQueue = workQueue.filter(item =>
    item.status !== 'completed' && item.status !== 'cancelled'
  );
  const filteredQueue = activeQueue.filter(item => {
    if (workQueueFilter === 'priority') return item.priority === 'high' || item.priority === 'urgent';
    if (workQueueFilter === 'pending') return item.status === 'new' || item.status === 'assigned' || item.status === 'in_progress';
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="crm-card p-6 bg-gradient-to-r from-crm-surface via-crm-card to-crm-surface border border-crm-border">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-2xl font-bold text-white">
                Welcome back, {currentUser?.firstName || 'Team Member'}!
              </h1>
              <span className={clsx(
                "px-3 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider border",
                role === 'ADMIN' && "bg-purple-500/15 border-purple-500/30 text-purple-400",
                role === 'MANAGER' && "bg-blue-500/15 border-blue-500/30 text-blue-400",
                role === 'SALES' && "bg-emerald-500/15 border-emerald-500/30 text-emerald-400",
                role === 'SUPPORT' && "bg-amber-500/15 border-amber-500/30 text-amber-400"
              )}>
                {role} WORKSPACE
              </span>
            </div>
            <p className="text-crm-muted text-sm">
              {role === 'ADMIN' && "Executive System Dashboard — Organization-wide system health & metrics."}
              {role === 'MANAGER' && "Team Operational Dashboard — Monitor team tasks, pending work, and managed customers."}
              {role === 'SALES' && "Personal Sales Workspace — Manage assigned deals, sales tasks, and customer follow-ups."}
              {role === 'SUPPORT' && "Personal Support Workspace — Monitor assigned tickets, customer issues, and service SLAs."}
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs text-crm-muted bg-crm-surface px-4 py-2 rounded-xl border border-crm-border self-start md:self-auto">
            <Clock className="w-4 h-4 text-crm-primary" />
            <span>Role Data Isolated • Server Enforced</span>
          </div>
        </div>
      </div>

      {/* ROLE-BASED DASHBOARD STATS CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* ADMIN DASHBOARD CARDS — server-verified role */}
        {effectiveRole === 'ADMIN' && [
          { label: 'Total Customers', val: dashboardData?.totalCustomers ?? 0, sub: 'Organization-wide customers', icon: Building2, color: 'text-amber-400' },
          { label: 'Total Users', val: dashboardData?.totalUsers ?? 0, sub: 'Registered CRM accounts', icon: Users, color: 'text-blue-400' },
          { label: 'Active Users', val: dashboardData?.activeUsers ?? 0, sub: 'Enabled accounts', icon: UserCheck, color: 'text-emerald-400' },
          { label: 'Open Tasks', val: dashboardData?.openTasks ?? 0, sub: 'Active organization tasks', icon: CheckSquare, color: 'text-purple-400' },
        ].map((stat, i) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, delay: i * 0.05 }}
              className="crm-stat-card"
            >
              <div className="flex items-center justify-between mb-3">
                <div className={clsx("p-2.5 rounded-xl bg-crm-surface border border-crm-border", stat.color)}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>
              <h3 className="text-crm-muted text-xs font-medium uppercase tracking-wider mb-1">{stat.label}</h3>
              <p className="text-3xl font-bold text-white mb-1">
                {loading ? <span className="inline-block w-10 h-7 bg-crm-border rounded animate-pulse" /> : stat.val}
              </p>
              <p className="text-xs text-crm-muted">{stat.sub}</p>
            </motion.div>
          );
        })}

        {/* MANAGER DASHBOARD CARDS — NO user statistics */}
        {effectiveRole === 'MANAGER' && [
          { label: 'Team Tasks', val: dashboardData?.assignedTasks ?? 0, sub: 'Total tasks assigned to team', icon: CheckSquare, color: 'text-blue-400' },
          { label: 'Pending Tasks', val: dashboardData?.pendingTasks ?? 0, sub: 'Active team work items', icon: Clock, color: 'text-amber-400' },
          { label: 'Completed Tasks', val: dashboardData?.completedTasks ?? 0, sub: 'Successfully resolved', icon: CheckCircle2, color: 'text-emerald-400' },
          { label: 'Overdue Tasks', val: dashboardData?.overdueTasks ?? 0, sub: 'Past due — needs follow-up', icon: AlertCircle, color: 'text-red-400' },
        ].map((stat, i) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, delay: i * 0.05 }}
              className="crm-stat-card"
            >
              <div className="flex items-center justify-between mb-3">
                <div className={clsx("p-2.5 rounded-xl bg-crm-surface border border-crm-border", stat.color)}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>
              <h3 className="text-crm-muted text-xs font-medium uppercase tracking-wider mb-1">{stat.label}</h3>
              <p className="text-3xl font-bold text-white mb-1">
                {loading ? <span className="inline-block w-10 h-7 bg-crm-border rounded animate-pulse" /> : stat.val}
              </p>
              <p className="text-xs text-crm-muted">{stat.sub}</p>
            </motion.div>
          );
        })}

        {/* SALES DASHBOARD CARDS */}
        {effectiveRole === 'SALES' && [
          { label: 'My Active Tasks', val: dashboardData?.pendingTasks ?? 0, sub: 'Non-completed assigned tasks', icon: CheckSquare, color: 'text-blue-400' },
          { label: 'Completed Tasks', val: dashboardData?.completedTasks ?? 0, sub: 'Tasks marked done', icon: CheckCircle2, color: 'text-emerald-400' },
          { label: "Today's Due", val: dashboardData?.todaysDue ?? 0, sub: 'Due by end of today', icon: Calendar, color: 'text-purple-400' },
          { label: 'Overdue Tasks', val: dashboardData?.overdueTasks ?? 0, sub: 'Past due date', icon: AlertCircle, color: 'text-red-400' },
        ].map((stat, i) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, delay: i * 0.05 }}
              className="crm-stat-card"
            >
              <div className="flex items-center justify-between mb-3">
                <div className={clsx("p-2.5 rounded-xl bg-crm-surface border border-crm-border", stat.color)}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>
              <h3 className="text-crm-muted text-xs font-medium uppercase tracking-wider mb-1">{stat.label}</h3>
              <p className="text-3xl font-bold text-white mb-1">
                {loading ? <span className="inline-block w-10 h-7 bg-crm-border rounded animate-pulse" /> : stat.val}
              </p>
              <p className="text-xs text-crm-muted">{stat.sub}</p>
            </motion.div>
          );
        })}

        {/* SUPPORT DASHBOARD CARDS */}
        {effectiveRole === 'SUPPORT' && [
          { label: 'Assigned Tasks', val: dashboardData?.assignedTasks ?? 0, sub: 'Total support tickets', icon: CheckSquare, color: 'text-blue-400' },
          { label: 'Pending Tasks', val: dashboardData?.pendingTasks ?? 0, sub: 'Open support items', icon: Clock, color: 'text-amber-400' },
          { label: 'Completed Tasks', val: dashboardData?.completedTasks ?? 0, sub: 'Resolved tickets', icon: CheckCircle2, color: 'text-emerald-400' },
          { label: 'Overdue Tasks', val: dashboardData?.overdueTasks ?? 0, sub: 'Exceeded resolution SLA', icon: AlertCircle, color: 'text-red-400' },
        ].map((stat, i) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, delay: i * 0.05 }}
              className="crm-stat-card"
            >
              <div className="flex items-center justify-between mb-3">
                <div className={clsx("p-2.5 rounded-xl bg-crm-surface border border-crm-border", stat.color)}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>
              <h3 className="text-crm-muted text-xs font-medium uppercase tracking-wider mb-1">{stat.label}</h3>
              <p className="text-3xl font-bold text-white mb-1">
                {loading ? <span className="inline-block w-10 h-7 bg-crm-border rounded animate-pulse" /> : stat.val}
              </p>
              <p className="text-xs text-crm-muted">{stat.sub}</p>
            </motion.div>
          );
        })}
      </div>

      {/* LEAD METRICS SECTION (ADMIN, MANAGER, SALES) */}
      {(effectiveRole === 'ADMIN' || effectiveRole === 'MANAGER' || effectiveRole === 'SALES') && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {[
            { label: 'Total Leads', val: dashboardData?.totalLeads ?? 0, icon: Target, color: 'text-white' },
            { label: 'New', val: dashboardData?.newLeads ?? 0, icon: Zap, color: 'text-blue-400' },
            { label: 'Qualified', val: dashboardData?.qualifiedLeads ?? 0, icon: CheckCircle2, color: 'text-emerald-400' },
            { label: 'Converted', val: dashboardData?.convertedLeads ?? 0, icon: Handshake, color: 'text-purple-400' },
            { label: 'Lost', val: dashboardData?.lostLeads ?? 0, icon: AlertCircle, color: 'text-red-400' },
            { label: 'Conv Rate', val: `${dashboardData?.leadConversionRate ?? 0}%`, icon: Percent, color: 'text-amber-400' }
          ].map((stat, i) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.2, delay: i * 0.05 }}
                className="bg-crm-surface border border-crm-border p-4 rounded-xl flex flex-col items-center justify-center text-center hover:border-crm-primary/30 transition-colors"
              >
                <Icon className={`w-6 h-6 mb-2 ${stat.color}`} />
                <p className="text-2xl font-bold text-white mb-1">
                  {loading ? <span className="inline-block w-8 h-6 bg-crm-border rounded animate-pulse" /> : stat.val}
                </p>
                <h3 className="text-crm-muted text-[10px] font-bold uppercase tracking-wider">{stat.label}</h3>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* DEAL METRICS SECTION (ADMIN, MANAGER, SALES) */}
      {(effectiveRole === 'ADMIN' || effectiveRole === 'MANAGER' || effectiveRole === 'SALES') && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {[
            { label: 'Total Deals', val: dashboardData?.totalDeals ?? 0, icon: Briefcase, color: 'text-white' },
            { label: 'Open', val: dashboardData?.openDeals ?? 0, icon: Clock, color: 'text-blue-400' },
            { label: 'Won', val: dashboardData?.wonDeals ?? 0, icon: CheckCircle2, color: 'text-emerald-400' },
            { label: 'Lost', val: dashboardData?.lostDeals ?? 0, icon: AlertCircle, color: 'text-red-400' },
            { label: 'Win Rate', val: `${dashboardData?.dealWinRate ?? 0}%`, icon: Percent, color: 'text-amber-400' },
            { label: 'Avg Size', val: `$${dashboardData?.averageDealSize?.toLocaleString() ?? 0}`, icon: TrendingUp, color: 'text-purple-400' }
          ].map((stat, i) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.2, delay: i * 0.05 }}
                className="bg-crm-surface border border-crm-border p-4 rounded-xl flex flex-col items-center justify-center text-center hover:border-crm-primary/30 transition-colors"
              >
                <Icon className={`w-6 h-6 mb-2 ${stat.color}`} />
                <p className="text-2xl font-bold text-white mb-1">
                  {loading ? <span className="inline-block w-8 h-6 bg-crm-border rounded animate-pulse" /> : stat.val}
                </p>
                <h3 className="text-crm-muted text-[10px] font-bold uppercase tracking-wider">{stat.label}</h3>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* DYNAMIC WORK QUEUE SECTION */}
      <div className="w-full">
        <motion.div 
          initial={{ opacity: 0, y: 20 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ duration: 0.3 }}
          className="crm-card p-6 flex flex-col gap-4"
        >
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                <LifeBuoy className="w-5 h-5 text-crm-primary" />
                Dynamic Work Queue
              </h2>
              <p className="text-xs text-crm-muted">
                {effectiveRole === 'ADMIN' && "Organization-wide active work queue"}
                {effectiveRole === 'MANAGER' && "Team assigned work items & queue"}
                {(effectiveRole === 'SALES' || effectiveRole === 'SUPPORT') && "Your personal assigned work queue"}
              </p>
            </div>

            {/* Filter Pills */}
            <div className="flex bg-crm-surface p-1 rounded-lg border border-crm-border">
              {(['all', 'priority', 'pending'] as const).map(tab => (
                <button
                  key={tab}
                  onClick={() => setWorkQueueFilter(tab)}
                  className={clsx(
                    "px-3 py-1 rounded-md text-xs font-medium transition-colors capitalize",
                    workQueueFilter === tab ? "bg-crm-card text-white shadow-sm" : "text-crm-muted hover:text-white"
                  )}
                >
                  {tab === 'priority' ? 'High Priority' : tab}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3 mt-2">
            {loading ? (
              <div className="flex items-center justify-center h-40 text-crm-muted text-sm gap-3">
                <div className="w-5 h-5 border-2 border-crm-primary border-t-transparent rounded-full animate-spin" />
                Loading dynamic work queue…
              </div>
            ) : filteredQueue.length === 0 ? (
              <div className="p-8 text-center text-crm-muted border border-dashed border-crm-border rounded-xl">
                <p className="font-semibold text-white text-sm mb-1">No work items in queue matching filter</p>
                <p className="text-xs mb-4">You have resolved all assigned items for this filter.</p>
                <Link
                  to="/tasks"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-crm-primary text-white text-xs font-medium hover:bg-crm-primary-hover transition-colors"
                >
                  <Plus className="w-4 h-4" /> Go to Tasks
                </Link>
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
                    className="p-4 rounded-xl bg-crm-surface border border-crm-border hover:border-crm-primary/50 transition-all flex items-start gap-4 group cursor-pointer"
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

      {/* RECENT ACTIVITIES SECTION (ADMIN ONLY) */}
      {effectiveRole === 'ADMIN' && (
        <div className="w-full">
          <RecentActivities />
        </div>
      )}
    </div>
  );
};
