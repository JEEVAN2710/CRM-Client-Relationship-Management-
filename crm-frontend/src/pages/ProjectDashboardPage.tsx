import React from 'react';
import { 
  TrendingUp, 
  ArrowUpRight, 
  BarChart3, 
  Activity, 
  PieChart as PieIcon, 
  CheckSquare,
  Building2,
  FolderKanban,
  CheckCircle2,
  AlertTriangle,
  Bug
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import clsx from 'clsx';
import { RecentActivities } from '../features/activity/components/RecentActivities';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, 
  ResponsiveContainer, BarChart, Bar, Cell, PieChart, Pie 
} from 'recharts';

const DEFAULT_CHART_COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#64748b'];

export const ProjectDashboardPage: React.FC = () => {
  const navigate = useNavigate();

  // PM Dummy Data
  const pmData = {
    totalProjects: 45,
    activeProjects: 24,
    atRiskProjects: 5,
    completedProjects: 16,
    totalTasks: 184,
    completedTasks: 125,
    overdueTasks: 12,
    blockedTasks: 8,
    openTasks: 39,
    storyPointsCompleted: 450,
    budgetAllocated: 1250000,
    budgetSpent: 840000,
    teamMembers: 32,
    clientApprovals: 8,
    openIssues: 15,
    resolvedIssuesToday: 3,
    criticalBugs: 2
  };

  const formatCurrency = (val: number) => `$${val.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;

  const taskPriorityData = [
    { name: 'Low', value: 20 },
    { name: 'Medium', value: 80 },
    { name: 'High', value: 50 },
    { name: 'Urgent', value: 34 },
  ];

  const projectStatusData = [
    { name: 'Active', value: pmData.activeProjects },
    { name: 'Completed', value: pmData.completedProjects },
    { name: 'At Risk', value: pmData.atRiskProjects },
  ];

  const taskStatusData = [
    { name: 'Pending', value: pmData.totalTasks - pmData.completedTasks - pmData.overdueTasks },
    { name: 'Completed', value: pmData.completedTasks },
    { name: 'Overdue', value: pmData.overdueTasks },
  ];

  const dynamicBudgetTrendData = [
    { name: 'Jan', allocated: 200000, spent: 150000 },
    { name: 'Feb', allocated: 450000, spent: 380000 },
    { name: 'Mar', allocated: 650000, spent: 540000 },
    { name: 'Apr', allocated: 900000, spent: 710000 },
    { name: 'May', allocated: 1100000, spent: 790000 },
    { name: 'Jun', allocated: 1250000, spent: 840000 },
  ];

  const recentProjects = [
    { id: 1, title: 'Website Redesign', client: 'Acme Corp', budget: 45000, status: 'IN_PROGRESS' },
    { id: 2, title: 'Mobile App V2', client: 'TechFlow', budget: 120000, status: 'AT_RISK' },
    { id: 3, title: 'Cloud Migration', client: 'GlobalNet', budget: 85000, status: 'COMPLETED' },
    { id: 4, title: 'Marketing Campaign', client: 'BrandPro', budget: 30000, status: 'IN_PROGRESS' },
    { id: 5, title: 'Security Audit', client: 'FinBank', budget: 55000, status: 'IN_PROGRESS' },
  ];

  const upcomingTasks = [
    { id: 1, title: 'Finalize Mockups', dueDate: 'Today', priority: 'HIGH' },
    { id: 2, title: 'Database Schema Review', dueDate: 'Tomorrow', priority: 'MEDIUM' },
    { id: 3, title: 'Client Presentation', dueDate: 'Tomorrow', priority: 'HIGH' },
    { id: 4, title: 'Deploy Staging', dueDate: '2 days', priority: 'URGENT' },
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* ENTERPRISE PM COMMAND BAR */}
      <div className="bg-crm-card border border-crm-border rounded-2xl p-5 shadow-xl grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4">
        {/* PM KPI 1 */}
        <div className="p-3 rounded-xl bg-crm-surface/70 border border-crm-border/60">
          <span className="text-[10px] font-bold text-crm-muted uppercase block">Total Projects</span>
          <div className="text-lg font-extrabold text-crm-text mt-0.5">{pmData.totalProjects}</div>
        </div>
        {/* PM KPI 2 */}
        <div className="p-3 rounded-xl bg-crm-surface/70 border border-crm-border/60">
          <span className="text-[10px] font-bold text-crm-muted uppercase block">Active Projects</span>
          <div className="text-lg font-extrabold text-blue-400 mt-0.5">{pmData.activeProjects}</div>
        </div>
        {/* PM KPI 3 */}
        <div className="p-3 rounded-xl bg-crm-surface/70 border border-crm-border/60">
          <span className="text-[10px] font-bold text-crm-muted uppercase block">At Risk</span>
          <div className="text-lg font-extrabold text-red-400 mt-0.5">{pmData.atRiskProjects}</div>
        </div>
        {/* PM KPI 4 */}
        <div className="p-3 rounded-xl bg-crm-surface/70 border border-crm-border/60">
          <span className="text-[10px] font-bold text-crm-muted uppercase block">Completed</span>
          <div className="text-lg font-extrabold text-emerald-400 mt-0.5">{pmData.completedProjects}</div>
        </div>

        {/* PM KPI 5 */}
        <div className="p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/20">
          <span className="text-[10px] font-bold text-indigo-400 uppercase block">Total Tasks</span>
          <div className="text-lg font-extrabold text-indigo-300 mt-0.5">{pmData.totalTasks}</div>
        </div>
        {/* PM KPI 6 */}
        <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
          <span className="text-[10px] font-bold text-emerald-400 uppercase block">Tasks Done</span>
          <div className="text-lg font-extrabold text-emerald-300 mt-0.5">{pmData.completedTasks}</div>
        </div>
        {/* PM KPI 7 */}
        <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20">
          <span className="text-[10px] font-bold text-amber-400 uppercase block">Budget Spent</span>
          <div className="text-lg font-extrabold text-amber-300 mt-0.5">{formatCurrency(pmData.budgetSpent)}</div>
        </div>
        {/* PM KPI 8 */}
        <div className="p-3 rounded-xl bg-violet-500/10 border border-violet-500/20">
          <span className="text-[10px] font-bold text-violet-400 uppercase block">Team Members</span>
          <div className="text-lg font-extrabold text-violet-300 mt-0.5">{pmData.teamMembers}</div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* ROW 1 (FIXED HEIGHT ~340PX) */}
      {/* ========================================================= */}
      <div className="grid grid-cols-12 gap-6">
        {/* 1. Large Budget Trend Chart */}
        <div className="col-span-12 lg:col-span-6 crm-card p-5 bg-crm-card border border-crm-border rounded-2xl shadow-xl flex flex-col justify-between h-[340px]">
          <div className="flex items-center justify-between mb-2 flex-wrap gap-1">
            <div>
              <h3 className="text-sm font-extrabold text-crm-text flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-crm-primary" /> Budget Allocation vs Spend
              </h3>
              <p className="text-[11px] text-crm-muted">Cumulative tracking of project finances ($)</p>
            </div>
            <div className="flex items-center gap-3 text-[10px] font-bold">
              <span className="flex items-center gap-1 text-blue-400">
                <span className="w-2.5 h-2.5 rounded-full bg-[#3b82f6]" /> Allocated
              </span>
              <span className="flex items-center gap-1 text-emerald-400">
                <span className="w-2.5 h-2.5 rounded-full bg-[#10b981]" /> Spent
              </span>
            </div>
          </div>

          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dynamicBudgetTrendData}>
                <defs>
                  <linearGradient id="budgetAllocGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="budgetSpentGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--crm-border)" vertical={false} />
                <XAxis dataKey="name" stroke="#A3A8B8" tick={{ fill: '#A3A8B8', fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis stroke="#A3A8B8" tick={{ fill: '#A3A8B8', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${v >= 1000 ? (v / 1000).toFixed(0) + 'k' : v}`} />
                <RechartsTooltip contentStyle={{ backgroundColor: 'var(--crm-surface)', borderColor: 'var(--crm-border)', color: 'var(--crm-text)', borderRadius: '0.75rem' }} />
                <Area type="monotone" dataKey="allocated" name="Allocated ($)" stroke="#3b82f6" strokeWidth={2.5} fillOpacity={1} fill="url(#budgetAllocGrad)" isAnimationActive={true} animationDuration={1200} />
                <Area type="monotone" dataKey="spent" name="Spent ($)" stroke="#10b981" strokeWidth={2.5} fillOpacity={1} fill="url(#budgetSpentGrad)" isAnimationActive={true} animationDuration={1400} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 2. Project Status Pie Chart */}
        <div className="col-span-12 sm:col-span-6 lg:col-span-3 crm-card p-4 sm:p-5 bg-crm-card border border-crm-border rounded-2xl shadow-xl flex flex-col justify-between h-[340px]">
          <div>
            <h3 className="text-xs font-extrabold text-crm-text flex items-center gap-1.5 mb-0.5 truncate">
              <PieIcon className="w-3.5 h-3.5 text-purple-400" /> Projects by Status
            </h3>
            <p className="text-[10px] text-crm-muted truncate">Current portfolio breakdown</p>
          </div>

          <div className="h-44 w-full my-auto">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={projectStatusData} cx="50%" cy="50%" innerRadius={35} outerRadius={55} paddingAngle={4} dataKey="value">
                  {projectStatusData.map((_, index) => (
                    <Cell key={`cell-pm-status-${index}`} fill={DEFAULT_CHART_COLORS[index % DEFAULT_CHART_COLORS.length]} />
                  ))}
                </Pie>
                <RechartsTooltip contentStyle={{ backgroundColor: 'var(--crm-surface)', borderColor: 'var(--crm-border)', color: 'var(--crm-text)', borderRadius: '0.5rem', fontSize: '11px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-1 border-t border-crm-border/60 pt-2 text-[10px]">
            {projectStatusData.map((stat, i) => (
              <div key={stat.name} className="flex items-center justify-between text-crm-muted">
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: DEFAULT_CHART_COLORS[i] }} />
                  {stat.name}
                </span>
                <span className="font-bold text-crm-text">{((stat.value / pmData.totalProjects) * 100).toFixed(0)}%</span>
              </div>
            ))}
          </div>
        </div>

        {/* 3. Latest Projects Table */}
        <div className="col-span-12 sm:col-span-6 lg:col-span-3 crm-card p-4 sm:p-5 bg-crm-card border border-crm-border rounded-2xl shadow-xl flex flex-col justify-between h-[340px] overflow-hidden">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-extrabold text-crm-text flex items-center gap-1.5 truncate">
              <FolderKanban className="w-3.5 h-3.5 text-crm-primary" /> Active Projects
            </h3>
            <button onClick={() => navigate('/projects')} className="text-[10px] text-crm-primary font-bold hover:underline">
              View All
            </button>
          </div>

          <div className="overflow-y-auto custom-scrollbar flex-1">
            <table className="w-full text-[11px] text-left text-crm-text">
              <thead className="text-[9px] text-crm-muted uppercase bg-crm-surface/80 border-b border-crm-border sticky top-0">
                <tr>
                  <th scope="col" className="px-2.5 py-1.5 font-bold">Project</th>
                  <th scope="col" className="px-2.5 py-1.5 font-bold text-right">Budget</th>
                  <th scope="col" className="px-2.5 py-1.5 font-bold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-crm-border/60">
                {recentProjects.map((proj) => (
                  <tr key={proj.id} onClick={() => navigate(`/projects/${proj.id}`)} className="hover:bg-crm-surface/70 cursor-pointer">
                    <td className="px-2.5 py-2 font-bold text-crm-text truncate max-w-[110px]">
                      {proj.title}
                    </td>
                    <td className="px-2.5 py-2 text-right font-extrabold text-emerald-400">
                      ${(proj.budget).toLocaleString()}
                    </td>
                    <td className="px-2.5 py-2">
                      <span className={clsx(
                        "px-1.5 py-0.5 rounded text-[8px] font-extrabold uppercase border",
                        proj.status === 'COMPLETED' ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-400" :
                        proj.status === 'AT_RISK' ? "bg-red-500/15 border-red-500/30 text-red-400" :
                        "bg-blue-500/15 border-blue-500/30 text-blue-400"
                      )}>
                        {proj.status.replace('_', ' ')}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* ROW 2 (FIXED HEIGHT ~280PX) */}
      {/* ========================================================= */}
      <div className="grid grid-cols-12 gap-6">
        
        {/* 1. High Priority Tasks */}
        <div className="col-span-12 sm:col-span-6 lg:col-span-3 crm-card p-5 bg-crm-card border border-crm-border rounded-2xl shadow-xl flex flex-col justify-between h-[280px]">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-red-500/15 border border-red-500/30 text-red-400 shadow-sm">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-crm-muted text-[11px] font-bold uppercase tracking-wider">Risks</h4>
                  <p className="text-crm-text text-xs font-extrabold">At Risk Projects</p>
                </div>
              </div>
              <span className="text-[10px] font-extrabold text-red-400 bg-red-500/15 border border-red-500/30 px-2 py-0.5 rounded-md">
                ACTION REQ
              </span>
            </div>

            <div className="mt-2">
              <div className="text-3xl font-extrabold text-crm-text tracking-tight">
                {pmData.atRiskProjects}
              </div>
              <p className="text-[11px] text-crm-muted mt-1">Projects needing immediate attention</p>
            </div>
          </div>

          <button 
            onClick={() => navigate('/projects?filter=at_risk')}
            className="w-full py-2 bg-crm-surface border border-crm-border hover:border-red-500/40 text-xs font-bold text-crm-text rounded-xl transition-all cursor-pointer text-center"
          >
            Review At Risk Projects →
          </button>
        </div>

        {/* 2. Open Projects */}
        <div className="col-span-12 sm:col-span-6 lg:col-span-3 crm-card p-5 bg-crm-card border border-crm-border rounded-2xl shadow-xl flex flex-col justify-between h-[280px]">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-purple-500/15 border border-purple-500/30 text-purple-400 shadow-sm">
                  <FolderKanban className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-crm-muted text-[11px] font-bold uppercase tracking-wider">Portfolio</h4>
                  <p className="text-crm-text text-xs font-extrabold">Active Projects</p>
                </div>
              </div>
              <span className="text-[10px] font-extrabold text-emerald-400 bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 rounded-md flex items-center gap-0.5">
                <ArrowUpRight className="w-3 h-3" /> +5.2%
              </span>
            </div>

            <div className="mt-2">
              <div className="text-3xl font-extrabold text-crm-text tracking-tight">{pmData.activeProjects}</div>
              <p className="text-[11px] text-crm-muted mt-1">
                Ongoing project executions
              </p>
            </div>
          </div>

          <button 
            onClick={() => navigate('/projects')}
            className="w-full py-2 bg-crm-surface border border-crm-border hover:border-purple-500/40 text-xs font-bold text-crm-text rounded-xl transition-all cursor-pointer text-center"
          >
            Open Project Board →
          </button>
        </div>

        {/* 3. Task Progress */}
        <div className="col-span-12 sm:col-span-6 lg:col-span-3 crm-card p-5 bg-crm-card border border-crm-border rounded-2xl shadow-xl flex flex-col justify-between h-[280px]">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 shadow-sm">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-crm-muted text-[11px] font-bold uppercase tracking-wider">Execution</h4>
                  <p className="text-crm-text text-xs font-extrabold">Task Progress</p>
                </div>
              </div>
              <span className="text-[10px] font-mono font-extrabold text-emerald-400 bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 rounded-md">
                COMP: {((pmData.completedTasks / pmData.totalTasks) * 100).toFixed(0)}%
              </span>
            </div>

            <div className="mt-2">
              <div className="text-2xl font-extrabold text-crm-text flex items-center justify-between">
                <div>{pmData.completedTasks} <span className="text-xs text-emerald-400 font-semibold">Done</span></div>
                <div className="text-sm font-bold text-blue-400">{pmData.storyPointsCompleted} <span className="text-xs font-semibold">pts</span></div>
              </div>
              <div className="w-full bg-crm-surface h-2 rounded-full overflow-hidden border border-crm-border mt-2">
                <div className="h-full bg-emerald-400 rounded-full" style={{ width: `${(pmData.completedTasks / pmData.totalTasks) * 100}%` }} />
              </div>
              <div className="text-[10px] text-crm-muted mt-2 grid grid-cols-2 gap-2">
                <span className="flex justify-between">Open: <strong className="text-blue-400">{pmData.openTasks}</strong></span>
                <span className="flex justify-between">Overdue: <strong className="text-red-400">{pmData.overdueTasks}</strong></span>
                <span className="flex justify-between">Blocked: <strong className="text-orange-400">{pmData.blockedTasks}</strong></span>
              </div>
            </div>
          </div>

          <button 
            onClick={() => navigate('/tasks')}
            className="w-full py-2 bg-crm-surface border border-crm-border hover:border-emerald-500/40 text-xs font-bold text-crm-text rounded-xl transition-all cursor-pointer text-center"
          >
            Manage Task Queue →
          </button>
        </div>

        {/* 4. Budget Overview */}
        <div className="col-span-12 sm:col-span-6 lg:col-span-3 crm-card p-5 bg-crm-card border border-crm-border rounded-2xl shadow-xl flex flex-col justify-between h-[280px]">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-blue-500/15 border border-blue-500/30 text-blue-400 shadow-sm">
                  <Activity className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-crm-muted text-[11px] font-bold uppercase tracking-wider">Financial</h4>
                  <p className="text-crm-text text-xs font-extrabold">Budget Utilization</p>
                </div>
              </div>
              <span className="text-[10px] font-extrabold text-blue-400 bg-blue-500/15 border border-blue-500/30 px-2 py-0.5 rounded-md flex items-center gap-0.5">
                {((pmData.budgetSpent / pmData.budgetAllocated) * 100).toFixed(1)}% Used
              </span>
            </div>

            <div className="mt-2">
              <div className="text-2xl font-extrabold text-crm-text tracking-tight">
                {formatCurrency(pmData.budgetAllocated)}
              </div>
              <p className="text-[11px] text-crm-muted mt-1">
                Total Allocated • Spent: <strong className="text-emerald-400">{formatCurrency(pmData.budgetSpent)}</strong>
              </p>
            </div>
          </div>

          <button 
            onClick={() => navigate('/reports/financial')}
            className="w-full py-2 bg-crm-surface border border-crm-border hover:border-blue-500/40 text-xs font-bold text-crm-text rounded-xl transition-all cursor-pointer text-center"
          >
            View Financial Report →
          </button>
        </div>

      </div>

      {/* ========================================================= */}
      {/* ROW 3 (FIXED HEIGHT ~320PX) */}
      {/* ========================================================= */}
      <div className="grid grid-cols-12 gap-6">

        {/* 1. Tasks by Priority */}
        <div className="col-span-12 lg:col-span-4 crm-card p-5 bg-crm-card border border-crm-border rounded-2xl shadow-xl flex flex-col justify-between h-[320px]">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h3 className="text-xs font-extrabold text-crm-text flex items-center gap-1.5">
                <PieIcon className="w-4 h-4 text-amber-400" /> Tasks by Priority
              </h3>
              <p className="text-[10px] text-crm-muted">Task volume across priority levels</p>
            </div>
          </div>

          <div className="h-56 w-full mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={taskPriorityData} cx="50%" cy="50%" innerRadius={40} outerRadius={70} paddingAngle={2} dataKey="value" label={({name, percent}) => `${name} ${percent ? (percent * 100).toFixed(0) : 0}%`} labelLine={false}>
                  {taskPriorityData.map((_, index) => (
                    <Cell key={`cell-priority-${index}`} fill={DEFAULT_CHART_COLORS[index % DEFAULT_CHART_COLORS.length]} />
                  ))}
                </Pie>
                <RechartsTooltip contentStyle={{ backgroundColor: 'var(--crm-surface)', borderColor: 'var(--crm-border)', color: 'var(--crm-text)', borderRadius: '0.5rem', fontSize: '11px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 2. Task Status Distribution */}
        <div className="col-span-12 lg:col-span-4 crm-card p-5 bg-crm-card border border-crm-border rounded-2xl shadow-xl flex flex-col justify-between h-[320px]">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h3 className="text-xs font-extrabold text-crm-text flex items-center gap-1.5">
                <BarChart3 className="w-4 h-4 text-emerald-400" /> Project Task Distribution
              </h3>
              <p className="text-[10px] text-crm-muted">Operational task volume breakdown</p>
            </div>
          </div>

          <div className="h-56 w-full mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={taskStatusData} layout="vertical" margin={{ top: 5, right: 15, left: 10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--crm-border)" horizontal={false} />
                <XAxis type="number" stroke="#A3A8B8" tick={{ fill: '#A3A8B8', fontSize: 10 }} />
                <YAxis dataKey="name" type="category" stroke="#A3A8B8" tick={{ fill: '#A3A8B8', fontSize: 10 }} width={80} />
                <RechartsTooltip contentStyle={{ backgroundColor: 'var(--crm-surface)', borderColor: 'var(--crm-border)', color: 'var(--crm-text)', borderRadius: '0.5rem', fontSize: '11px' }} />
                <Bar dataKey="value" fill="#10b981" radius={[0, 4, 4, 0]}>
                  {taskStatusData.map((_, index) => (
                    <Cell key={`cell-pm-task-${index}`} fill={DEFAULT_CHART_COLORS[index % DEFAULT_CHART_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 3. Issue & Bug Tracker Widget */}
        <div className="col-span-12 lg:col-span-4 crm-card p-5 bg-crm-card border border-crm-border rounded-2xl shadow-xl flex flex-col justify-between h-[320px]">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-orange-500/15 border border-orange-500/30 text-orange-400 shadow-sm">
                  <Bug className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-crm-muted text-[11px] font-bold uppercase tracking-wider">Quality</h4>
                  <p className="text-crm-text text-xs font-extrabold">Issue Tracker</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-4">
              <div className="p-3 bg-crm-surface rounded-xl border border-crm-border text-center">
                <div className="text-2xl font-extrabold text-crm-text">{pmData.openIssues}</div>
                <div className="text-[10px] text-crm-muted font-bold uppercase mt-1">Open Issues</div>
              </div>
              <div className="p-3 bg-crm-surface rounded-xl border border-crm-border text-center">
                <div className="text-2xl font-extrabold text-emerald-400">{pmData.resolvedIssuesToday}</div>
                <div className="text-[10px] text-crm-muted font-bold uppercase mt-1">Resolved Today</div>
              </div>
            </div>

            <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-3 flex items-start gap-3">
              <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
              <div>
                <h5 className="text-xs font-bold text-red-400">Critical Bugs Detected</h5>
                <p className="text-[10px] text-red-400/80 mt-0.5">
                  There are {pmData.criticalBugs} critical issues blocking current sprints.
                </p>
              </div>
            </div>
          </div>
          
          <button 
            onClick={() => navigate('/projects')}
            className="w-full py-2 mt-4 bg-crm-surface border border-crm-border hover:border-orange-500/40 text-xs font-bold text-crm-text rounded-xl transition-all cursor-pointer text-center"
          >
            Go to Issue Board →
          </button>
        </div>

      </div>

      {/* ========================================================= */}
      {/* SCROLLABLE SECTION */}
      {/* ========================================================= */}
      <div className="pt-4 border-t border-crm-border/80 space-y-6">

        <div className="flex items-center justify-between">
          <h2 className="text-base font-extrabold text-crm-text flex items-center gap-2">
            <Activity className="w-5 h-5 text-crm-primary" /> PM Detailed Audit, Activity Stream & Recent Clients
          </h2>
          <span className="text-xs text-crm-muted">Scrollable Secondary Dashboard Section</span>
        </div>

        <div className="grid grid-cols-12 gap-6">

          {/* Activity Timeline (Span 6) */}
          <div className="col-span-12 lg:col-span-6 crm-card p-6 bg-crm-card border border-crm-border rounded-2xl shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-extrabold text-crm-text flex items-center gap-2">
                <Activity className="w-4 h-4 text-crm-primary" /> PM Recent Activities
              </h3>
              <span className="text-xs text-crm-muted">Latest project updates</span>
            </div>
            <div className="max-h-[320px] overflow-y-auto custom-scrollbar border border-crm-border/60 rounded-xl p-3.5 bg-crm-surface/50">
              <RecentActivities />
            </div>
          </div>

          {/* Upcoming Tasks (Span 3) */}
          <div className="col-span-12 sm:col-span-6 lg:col-span-3 crm-card p-5 bg-crm-card border border-crm-border rounded-2xl shadow-xl flex flex-col justify-between min-h-[320px]">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-extrabold text-crm-text flex items-center gap-1.5">
                <CheckSquare className="w-4 h-4 text-pink-400" /> Upcoming Deadlines
              </h3>
              <button onClick={() => navigate('/tasks')} className="text-[10px] text-crm-primary font-bold hover:underline">
                Manage
              </button>
            </div>

            <div className="space-y-2 flex-1 overflow-y-auto max-h-[260px] custom-scrollbar">
              {upcomingTasks.map((t: any) => (
                <div key={t.id} onClick={() => navigate('/tasks')} className="p-2.5 rounded-xl bg-crm-surface border border-crm-border/60 hover:border-pink-500/40 transition-colors cursor-pointer text-xs">
                  <h4 className="font-bold text-crm-text truncate">{t.title}</h4>
                  <div className="flex justify-between items-center mt-1 text-[10px] text-crm-muted">
                    <span>Due: <strong className="text-amber-400">{t.dueDate}</strong></span>
                    <span className="text-pink-400 uppercase font-bold">{t.priority}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Clients (Span 3) */}
          <div className="col-span-12 sm:col-span-6 lg:col-span-3 crm-card p-5 bg-crm-card border border-crm-border rounded-2xl shadow-xl flex flex-col justify-between min-h-[320px]">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-extrabold text-crm-text flex items-center gap-1.5">
                <Building2 className="w-4 h-4 text-amber-400" /> Key Clients
              </h3>
              <button onClick={() => navigate('/customers')} className="text-[10px] text-crm-primary font-bold hover:underline">
                View All
              </button>
            </div>

            <div className="space-y-2 flex-1 overflow-y-auto max-h-[260px] custom-scrollbar">
              {[
                { id: 1, name: 'Acme Corp', contact: 'John Doe', status: 'ACTIVE' },
                { id: 2, name: 'TechFlow', contact: 'Jane Smith', status: 'ACTIVE' },
                { id: 3, name: 'GlobalNet', contact: 'Bob Johnson', status: 'ACTIVE' },
                { id: 4, name: 'BrandPro', contact: 'Alice Williams', status: 'ACTIVE' },
              ].map((c: any) => (
                <div key={c.id} onClick={() => navigate('/customers')} className="p-2.5 rounded-xl bg-crm-surface border border-crm-border/60 hover:border-amber-500/40 transition-colors cursor-pointer text-xs flex items-center justify-between">
                  <div>
                    <h4 className="font-bold text-crm-text text-xs">{c.name}</h4>
                    <p className="text-[10px] text-crm-muted">{c.contact}</p>
                  </div>
                  <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-crm-card border border-crm-border text-emerald-400">
                    {c.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};

export default ProjectDashboardPage;
