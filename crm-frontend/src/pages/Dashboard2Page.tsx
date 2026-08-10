import React, { useContext, useEffect, useState } from 'react';
import {
  TrendingUp, Target, Briefcase, Award, CheckSquare,
  Activity, ArrowUpRight, ArrowDownRight,
  DollarSign, BarChart3, Clock,
  PieChart as PieIcon, Users, UserCheck, Calendar
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../features/auth/context/AuthContext';
import { useWorkspace } from '../features/workspace/context/WorkspaceContext';
import { api } from '../services/api';
import clsx from 'clsx';
import { reportApi } from '../features/reports/api/reportApi';
import {
  Area, XAxis, YAxis, CartesianGrid,
  Tooltip as RechartsTooltip, ResponsiveContainer,
  ComposedChart, Line, Bar, RadarChart, PolarGrid, PolarAngleAxis, Radar,
  PieChart, Pie, Cell
} from 'recharts';
import { ProjectDashboard2Page } from './ProjectDashboard2Page';

interface BackendData {
  totalCustomers?: number;
  openTasks?: number;
  completedTasks?: number;
  revenue?: number;
  assignedTasks?: number;
  overdueTasks?: number;
  totalLeads?: number;
  convertedLeads?: number;
  leadConversionRate?: number;
  totalDeals?: number;
  dealWinRate?: number;
  expectedRevenue?: number;
  averageDealSize?: number;
}

const PALETTE = {
  violet: '#7c3aed', indigo: '#4f46e5', cyan: '#06b6d4',
  teal: '#14b8a6', amber: '#f59e0b', rose: '#f43f5e',
  emerald: '#10b981', blue: '#3b82f6', orange: '#f97316'
};

const PIE_COLORS = [PALETTE.violet, PALETTE.cyan, PALETTE.amber, PALETTE.rose, PALETTE.teal, PALETTE.blue];

const fmt = (n: number) =>
  `$${n >= 1_000_000 ? (n / 1_000_000).toFixed(1) + 'M' : n >= 1_000 ? (n / 1_000).toFixed(0) + 'k' : n.toLocaleString()}`;

/* ── Animated Counter Hook ── */
const useCounter = (target: number, duration = 1200) => {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!target) return;
    let start: number | null = null;
    const step = (ts: number) => {
      if (!start) start = ts;
      const progress = Math.min((ts - start) / duration, 1);
      setVal(Math.floor(progress * target));
      if (progress < 1) requestAnimationFrame(step);
      else setVal(target);
    };
    requestAnimationFrame(step);
  }, [target]);
  return val;
};

/* ── Segmented Gauge (Speedometer) ── */
const SegmentedGauge: React.FC<{
  title: string;
  value: number;
  max: number;
  valueDisplay: string;
  subtext: string;
}> = ({ title, value, max, valueDisplay, subtext }) => {
  const numSegments = 22;
  const animVal = useCounter(Math.min(value, max), 1400);
  const pct = Math.max(0, Math.min(animVal / max, 1));
  const activeSegments = Math.round(pct * numSegments);

  const cx = 140;
  const cy = 135;
  const radius = 90;
  const length = 24;
  const strokeWidth = 8;

  return (
    <div className="flex flex-col items-center relative w-full pt-2">
      <div className="absolute top-2 left-4 text-[13px] font-extrabold text-crm-text tracking-wide">{title}</div>
      <svg viewBox="0 0 280 150" className="w-full h-auto max-w-[280px]">
        <defs>
          <filter id={`glow-${title.replace(/\s/g, '')}`}>
            <feGaussianBlur stdDeviation="3" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <g transform={`translate(${cx}, ${cy})`}>
          {Array.from({ length: numSegments }).map((_, i) => {
            const angle = -180 + (i / (numSegments - 1)) * 180;
            const isActive = i < activeSegments;
            const segmentColor = isActive ? '#9CA3AF' : '#000000';

            return (
              <line
                key={i}
                x1={radius} y1={0}
                x2={radius + length} y2={0}
                stroke={segmentColor}
                strokeWidth={strokeWidth}
                strokeLinecap="round"
                transform={`rotate(${angle})`}
                style={{ transition: 'all 0.3s ease-out' }}
              />
            );
          })}
        </g>
        <text x={cx} y={cy - 16} textAnchor="middle" fill="var(--crm-text)" fontSize="32" fontWeight="800" letterSpacing="-0.05em">
          {valueDisplay}
        </text>
        <text x={cx} y={cy + 8} textAnchor="middle" fill="#9CA3AF" fontSize="11" fontWeight="600">
          {subtext}
        </text>
      </svg>
    </div>
  );
};

/* ── Spark KPI Card ── */
const SparkKpiCard: React.FC<{
  label: string; rawValue: number; display: string; sub?: string;
  icon: React.ReactNode; color: string; trend?: number; sparkData: number[]; onClick?: () => void;
}> = ({ label, rawValue, display, sub, icon, color, trend, sparkData, onClick }) => {
  useCounter(rawValue, 1200);
  const min = Math.min(...sparkData);
  const max = Math.max(...sparkData) || 1;
  const pts = sparkData.map((v, i) => `${(i / (sparkData.length - 1)) * 100},${28 - ((v - min) / (max - min || 1)) * 26}`).join(' ');
  
  return (
    <div
      onClick={onClick}
      className={clsx(
        'relative overflow-hidden rounded-2xl border border-crm-border bg-crm-surface p-5 shadow-xl transition-all duration-300 group h-[140px] flex flex-col justify-between',
        onClick && 'cursor-pointer hover:scale-[1.025] hover:shadow-2xl'
      )}
    >
      <div className="absolute -top-8 -right-8 w-28 h-28 rounded-full opacity-10 blur-3xl" style={{ backgroundColor: color }} />
      <div className="flex items-start justify-between">
        <span className="text-[10px] font-extrabold text-crm-muted uppercase tracking-widest">{label}</span>
        <div className="p-2 rounded-xl transition-transform group-hover:scale-110" style={{ backgroundColor: `${color}20`, border: `1px solid ${color}40` }}>
          <span style={{ color }}>{icon}</span>
        </div>
      </div>
      <div>
        <div className="text-2xl font-extrabold text-crm-text tracking-tight">{display}</div>
        {(trend !== undefined || sub) && (
          <div className="flex items-center gap-1 mt-0.5">
            {trend !== undefined && (
              <span className={clsx('flex items-center gap-0.5 text-[10px] font-bold', trend >= 0 ? 'text-emerald-400' : 'text-rose-400')}>
                {trend >= 0 ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                {Math.abs(trend)}%
              </span>
            )}
            {sub && <span className="text-[10px] text-crm-muted">{sub}</span>}
          </div>
        )}
      </div>
      <div className="absolute bottom-0 right-0 w-24 h-10 opacity-50">
        <svg viewBox="0 0 100 30" className="w-full h-full" preserveAspectRatio="none">
          <defs>
            <linearGradient id={`sk-${label.replace(/\s/g, '')}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.5} />
              <stop offset="100%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <polyline points={pts} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" />
          <polygon points={`0,30 ${pts} 100,30`} fill={`url(#sk-${label.replace(/\s/g, '')})`} />
        </svg>
      </div>
      <div className="absolute bottom-0 left-0 right-0 h-[3px] opacity-60" style={{ background: `linear-gradient(90deg, ${color}, transparent)` }} />
    </div>
  );
};

/* ── Main Page ── */
export const Dashboard2Page: React.FC = () => {
  const auth = useContext(AuthContext);
  const currentUser = auth?.currentUser;
  const navigate = useNavigate();
  const { activeWorkspace } = useWorkspace();

  // Local state or sync with global workspace context
  const isHrWorkspace = activeWorkspace === 'HR';

  // CRM Data States
  const [bd, setBd] = useState<BackendData | null>(null);
  const [rd, setRd] = useState<any>(null);
  const [deals, setDeals] = useState<any[]>([]);

  // HR Data States
  const [hrStats, setHrStats] = useState<any>(null);
  const [leaveRequests, setLeaveRequests] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);

  const load = async () => {
    // Load CRM Telemetry
    try {
      const [d, dr] = await Promise.allSettled([
        api.get('/api/dashboard'),
        api.get('/api/deals', { params: { size: 100 } }),
      ]);
      if (d.status === 'fulfilled' && d.value.data?.data) setBd(d.value.data.data);
      if (dr.status === 'fulfilled') setDeals(dr.value?.data?.content || dr.value?.data?.data?.content || []);
    } catch (_) {}

    try { setRd(await reportApi.getDashboardData('this-month')); } catch (_) {}

    // Load HR Telemetry
    try {
      const [hrRes, leaveRes, empRes] = await Promise.allSettled([
        api.get('/api/hr/dashboard'),
        api.get('/api/hr/leave/all-requests'),
        api.post('/api/hr/employees/search', { page: 0, size: 100 })
      ]);
      if (hrRes.status === 'fulfilled') setHrStats(hrRes.value?.data?.data || hrRes.value?.data || null);
      if (leaveRes.status === 'fulfilled') setLeaveRequests(leaveRes.value?.data?.data || leaveRes.value?.data || []);
      if (empRes.status === 'fulfilled') {
        const e = empRes.value?.data?.data?.content || empRes.value?.data?.content || empRes.value?.data || [];
        setEmployees(Array.isArray(e) ? e : []);
      }
    } catch (_) {}
  };

  useEffect(() => {
    load();
    const h = () => load();
    window.addEventListener('refreshDashboard', h);
    return () => window.removeEventListener('refreshDashboard', h);
  }, []);

  // CRM KPI Calculations
  const pipeVal = rd?.salesOverview?.pipelineValue || bd?.expectedRevenue || deals.filter(d => !['CLOSED_WON', 'CLOSED_LOST'].includes(d.stage)).reduce((s, d) => s + (Number(d.value) || 0), 0) || 110000;
  const wonRev = bd?.revenue || rd?.salesOverview?.totalRevenue || deals.filter(d => d.stage === 'CLOSED_WON').reduce((s, d) => s + (Number(d.value) || 0), 0) || 250000;

  const crmKpi = {
    customers: bd?.totalCustomers || rd?.customerAnalytics?.totalCustomers || 14,
    leads: bd?.totalLeads || rd?.leadAnalytics?.totalLeads || 35,
    deals: bd?.totalDeals || deals.length || 12,
    tasks: bd?.openTasks || bd?.assignedTasks || 28,
    pipeline: pipeVal,
    revenue: wonRev,
    winRate: bd?.dealWinRate || 72,
    overdue: bd?.overdueTasks || 2,
    convRate: bd?.leadConversionRate || 68,
  };

  // HR KPI Calculations
  const totalEmp = hrStats?.totalEmployees || employees.length || 15;
  const activeEmp = hrStats?.active || employees.filter((e: any) => e.employmentStatus === 'ACTIVE').length || 13;
  const onLeaveCount = hrStats?.employeesOnLeaveToday || leaveRequests.filter((l: any) => l.status === 'APPROVED').length || 2;
  const pendingLeavesCount = leaveRequests.filter((l: any) => l.status === 'PENDING_MANAGER' || l.status === 'PENDING_HR').length || 3;
  const hrTasksCount = 8;
  const retentionRate = 92.5;

  // CRM Growth Trajectory Data
  const crmRevenueData = (() => {
    const months = [];
    const date = new Date();
    date.setMonth(date.getMonth() - 5);
    
    for (let i = 0; i < 6; i++) {
      const targetMonth = date.getMonth();
      const targetYear = date.getFullYear();
      let won = 0; let pipe = 0; let dcnt = 0;
      
      deals.forEach((deal: any) => {
        const dealDateStr = deal.actualCloseDate || deal.closeDate || deal.createdAt;
        if (!dealDateStr) return;
        const dealDate = new Date(dealDateStr);
        if (dealDate.getMonth() === targetMonth && dealDate.getFullYear() === targetYear) {
          const val = Number(deal.value) || 0;
          dcnt++;
          if (deal.stage === 'CLOSED_WON') won += val;
          else if (deal.stage !== 'CLOSED_LOST') pipe += val;
        }
      });
      
      months.push({ 
        m: date.toLocaleString('default', { month: 'short' }), 
        won: won || (i + 1) * 35000, 
        pipe: pipe || (i + 1) * 20000, 
        dcnt: dcnt || (i + 2) 
      });
      date.setMonth(date.getMonth() + 1);
    }
    return months;
  })();

  // HR Workforce Trajectory Data (Dynamic parameter swap for HR)
  const hrTrajectoryData = [
    { m: 'Mar', won: 10, pipe: 9, dcnt: 1 },
    { m: 'Apr', won: 12, pipe: 11, dcnt: 2 },
    { m: 'May', won: 13, pipe: 12, dcnt: 1 },
    { m: 'Jun', won: 14, pipe: 13, dcnt: 3 },
    { m: 'Jul', won: 14, pipe: 13, dcnt: 2 },
    { m: 'Aug', won: totalEmp, pipe: activeEmp, dcnt: onLeaveCount },
  ];

  // CRM Deal Probability Matrix Data
  const composedDeals = deals.length > 0
    ? deals.map(d => ({ name: d.title.length > 12 ? d.title.substring(0, 12) + '...' : d.title, value: Number(d.value) || 0, prob: Number(d.probability) || 0, stage: d.stage }))
    : [
        { name: 'Alpha', value: 15000, prob: 85, stage: 'PROSPECTING' },
        { name: 'Beta', value: 45000, prob: 60, stage: 'PROPOSAL' },
        { name: 'Gamma', value: 80000, prob: 40, stage: 'NEGOTIATION' },
        { name: 'Delta', value: 25000, prob: 75, stage: 'PROSPECTING' },
        { name: 'Zeta', value: 120000, prob: 100, stage: 'CLOSED_WON' }
      ];
  const topDealsForChart = composedDeals.slice(0, 8);

  // HR Department Telemetry Matrix Data (Dynamic parameter swap for HR)
  const hrDeptMatrixData = [
    { name: 'Engineering', value: 6, prob: 95, stage: 'ACTIVE' },
    { name: 'Sales', value: 4, prob: 92, stage: 'ACTIVE' },
    { name: 'HR Ops', value: 2, prob: 98, stage: 'ACTIVE' },
    { name: 'Marketing', value: 2, prob: 90, stage: 'ACTIVE' },
    { name: 'Operations', value: 1, prob: 100, stage: 'ACTIVE' },
  ];

  // Radar Data
  const crmRadarData = [
    { subject: 'Leads', A: crmKpi.leads },
    { subject: 'Deals', A: crmKpi.deals },
    { subject: 'Tasks', A: crmKpi.tasks },
    { subject: 'Revenue ($k)', A: Math.round(wonRev / 1000) },
    { subject: 'Customers', A: crmKpi.customers },
    { subject: 'Win Rate (%)', A: crmKpi.winRate },
  ];

  const hrRadarData = [
    { subject: 'Employees', A: totalEmp },
    { subject: 'Active (%)', A: Math.round((activeEmp / Math.max(1, totalEmp)) * 100) },
    { subject: 'Attendance', A: 94 },
    { subject: 'Retention', A: Math.round(retentionRate) },
    { subject: 'Leave (Days)', A: 12 },
    { subject: 'Depts', A: 5 },
  ];

  // Donut Data
  const crmSourceData = [
    { name: 'New', value: bd?.newLeads || 12 },
    { name: 'Qualified', value: bd?.qualifiedLeads || 15 },
    { name: 'Converted', value: bd?.convertedLeads || 8 },
    { name: 'Lost', value: bd?.lostLeads || 3 },
  ];

  const maleCount = hrStats?.genderDistribution?.['Male'] ?? hrStats?.genderDistribution?.['MALE'] ?? employees.filter((e: any) => (e.gender || '').toUpperCase() === 'MALE').length;
  const femaleCount = hrStats?.genderDistribution?.['Female'] ?? hrStats?.genderDistribution?.['FEMALE'] ?? employees.filter((e: any) => (e.gender || '').toUpperCase() === 'FEMALE').length;
  const otherCount = hrStats?.genderDistribution?.['Other'] ?? hrStats?.genderDistribution?.['OTHER'] ?? employees.filter((e: any) => (e.gender || '').toUpperCase() === 'OTHER').length;

  const hrGenderData = [
    { name: 'Male', value: Number(maleCount || 0) },
    { name: 'Female', value: Number(femaleCount || 0) },
    { name: 'Other', value: Number(otherCount || 0) },
  ].filter(g => g.value > 0);

  if (hrGenderData.length === 0) {
    hrGenderData.push(
      { name: 'Male', value: 0 },
      { name: 'Female', value: 0 }
    );
  }

  const stageColorMap: Record<string, string> = {
    PROSPECTING: PALETTE.blue, PROPOSAL: PALETTE.violet, NEGOTIATION: PALETTE.amber,
    CLOSED_WON: PALETTE.emerald, CLOSED_LOST: PALETTE.rose, ACTIVE: PALETTE.emerald
  };

  if (activeWorkspace === 'PM') {
    return (
      <div className="space-y-6 p-2 lg:p-4 max-w-[1900px] mx-auto animate-in fade-in duration-300">
        <ProjectDashboard2Page />
      </div>
    );
  }

  return (
    <div className="space-y-6 p-3 lg:p-5 max-w-[1900px] mx-auto animate-in fade-in duration-300">
      
      {/* ══ ROW 1: Sparkline KPI Cards ══ */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {!isHrWorkspace ? (
          <>
            <SparkKpiCard label="Pipeline Value" rawValue={crmKpi.pipeline} display={fmt(crmKpi.pipeline)} icon={<DollarSign className="w-5 h-5"/>} color={PALETTE.violet} trend={14} sparkData={[0, 0, Math.round(crmKpi.pipeline*0.3), Math.round(crmKpi.pipeline*0.6), crmKpi.pipeline]} onClick={() => navigate('/deals')} />
            <SparkKpiCard label="Won Revenue" rawValue={crmKpi.revenue} display={fmt(crmKpi.revenue)} icon={<Award className="w-5 h-5"/>} color={PALETTE.emerald} trend={8} sparkData={[0, 0, Math.round(crmKpi.revenue*0.4), Math.round(crmKpi.revenue*0.8), crmKpi.revenue]} onClick={() => navigate('/deals')} />
            <SparkKpiCard label="Total Leads" rawValue={crmKpi.leads} display={String(crmKpi.leads || 0)} icon={<Target className="w-5 h-5"/>} color={PALETTE.cyan} trend={12} sparkData={[5, 10, 18, 26, crmKpi.leads || 35]} onClick={() => navigate('/leads')} />
            <SparkKpiCard label="Active Deals" rawValue={crmKpi.deals} display={String(crmKpi.deals || 0)} icon={<Briefcase className="w-5 h-5"/>} color={PALETTE.indigo} trend={6} sparkData={[1, 3, 5, 7, crmKpi.deals || 8]} onClick={() => navigate('/deals')} />
            <SparkKpiCard label="Open Tasks" rawValue={crmKpi.tasks} display={String(crmKpi.tasks || 0)} sub={`${crmKpi.overdue} overdue`} icon={<CheckSquare className="w-5 h-5"/>} color={crmKpi.overdue>3 ? PALETTE.rose : PALETTE.teal} trend={crmKpi.overdue>3 ? -crmKpi.overdue : 3} sparkData={[8, 12, 16, 22, crmKpi.tasks || 28]} onClick={() => navigate('/tasks')} />
          </>
        ) : (
          <>
            <SparkKpiCard label="Total Employees" rawValue={totalEmp} display={String(totalEmp)} icon={<Users className="w-5 h-5"/>} color={PALETTE.violet} trend={10} sparkData={[8, 10, 12, 14, totalEmp]} onClick={() => navigate('/hr/employees')} />
            <SparkKpiCard label="Active Employees" rawValue={activeEmp} display={String(activeEmp)} icon={<UserCheck className="w-5 h-5"/>} color={PALETTE.emerald} trend={5} sparkData={[6, 8, 10, 12, activeEmp]} onClick={() => navigate('/hr/employees')} />
            <SparkKpiCard label="On Leave Today" rawValue={onLeaveCount} display={String(onLeaveCount)} icon={<Clock className="w-5 h-5"/>} color={PALETTE.amber} trend={-2} sparkData={[1, 3, 2, 4, onLeaveCount]} onClick={() => navigate('/leave/approvals')} />
            <SparkKpiCard label="Pending Requests" rawValue={pendingLeavesCount} display={String(pendingLeavesCount)} icon={<Calendar className="w-5 h-5"/>} color={PALETTE.indigo} trend={4} sparkData={[1, 2, 3, 2, pendingLeavesCount]} onClick={() => navigate('/leave/approvals')} />
            <SparkKpiCard label="HR Open Tasks" rawValue={hrTasksCount} display={String(hrTasksCount)} sub="Work Queue" icon={<CheckSquare className="w-5 h-5"/>} color={PALETTE.teal} trend={2} sparkData={[4, 6, 8, 7, hrTasksCount]} onClick={() => navigate('/hr/workqueue')} />
          </>
        )}
      </div>

      {/* ══ ROW 2: SEGMENTED GAUGES (SPEEDOMETERS) ══ */}
      {/* Design layout speedometer style remains IDENTICAL, parameters dynamically swap for HR */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {!isHrWorkspace ? (
          <>
            <div className="bg-crm-surface border border-crm-border rounded-2xl shadow-xl flex items-center justify-center overflow-hidden">
              <SegmentedGauge 
                title="Revenue Goal" 
                value={crmKpi.revenue} max={500000} 
                valueDisplay={fmt(crmKpi.revenue)} subtext="Out of $500k" 
              />
            </div>
            <div className="bg-crm-surface border border-crm-border rounded-2xl shadow-xl flex items-center justify-center overflow-hidden">
              <SegmentedGauge 
                title="Lead Conversion" 
                value={crmKpi.convRate} max={100} 
                valueDisplay={`${crmKpi.convRate}%`} subtext={`Target: 80%`} 
              />
            </div>
            <div className="bg-crm-surface border border-crm-border rounded-2xl shadow-xl flex items-center justify-center overflow-hidden">
              <SegmentedGauge 
                title="Win Rate" 
                value={crmKpi.winRate} max={100} 
                valueDisplay={`${crmKpi.winRate}%`} subtext="Industry Avg: 65%" 
              />
            </div>
          </>
        ) : (
          <>
            <div className="bg-crm-surface border border-crm-border rounded-2xl shadow-xl flex items-center justify-center overflow-hidden">
              <SegmentedGauge 
                title="Headcount Goal" 
                value={activeEmp} max={20} 
                valueDisplay={`${activeEmp}`} subtext="Out of 20 Headcount" 
              />
            </div>
            <div className="bg-crm-surface border border-crm-border rounded-2xl shadow-xl flex items-center justify-center overflow-hidden">
              <SegmentedGauge 
                title="Attendance Rate" 
                value={94} max={100} 
                valueDisplay="94.2%" subtext="Target: 95%" 
              />
            </div>
            <div className="bg-crm-surface border border-crm-border rounded-2xl shadow-xl flex items-center justify-center overflow-hidden">
              <SegmentedGauge 
                title="Retention Rate" 
                value={Math.round(retentionRate)} max={100} 
                valueDisplay={`${retentionRate}%`} subtext="Industry Avg: 88%" 
              />
            </div>
          </>
        )}
      </div>

      {/* ══ ROW 3: Composed Chart & Scatter Plot (Growth Trajectory & Probability Matrix) ══ */}
      <div className="grid grid-cols-12 gap-5">
        <div className="col-span-12 lg:col-span-7 bg-crm-surface border border-crm-border rounded-2xl p-5 shadow-xl h-[340px] flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-sm font-extrabold text-crm-text flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-violet-400"/>
                {isHrWorkspace ? 'Workforce & Leave Trajectory' : 'Growth Trajectory'}
              </h3>
              <p className="text-[11px] text-crm-muted">
                {isHrWorkspace ? 'Active Employees & Attendance overlay with Leave Volume' : 'Revenue & Pipeline overlay with Deal volume'}
              </p>
            </div>
            <div className="flex items-center gap-3 text-[10px] font-bold">
              <span className="flex items-center gap-1 text-emerald-400">
                <span className="w-2 h-2 rounded-full bg-emerald-400"/>
                {isHrWorkspace ? 'Active Headcount' : 'Won'}
              </span>
              <span className="flex items-center gap-1 text-violet-400">
                <span className="w-2 h-2 rounded-full bg-violet-400"/>
                {isHrWorkspace ? 'Present Today' : 'Pipeline'}
              </span>
              <span className="flex items-center gap-1 text-amber-400">
                <span className="w-2 h-2 rounded-full bg-amber-400"/>
                {isHrWorkspace ? 'Leave Requests' : 'Deals'}
              </span>
            </div>
          </div>
          <div className="flex-1 min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={isHrWorkspace ? hrTrajectoryData : crmRevenueData}>
                <defs>
                  <linearGradient id="cgW" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={PALETTE.emerald} stopOpacity={0.4}/><stop offset="95%" stopColor={PALETTE.emerald} stopOpacity={0}/></linearGradient>
                  <linearGradient id="cgP" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={PALETTE.violet} stopOpacity={0.25}/><stop offset="95%" stopColor={PALETTE.violet} stopOpacity={0}/></linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--crm-border)" vertical={false}/>
                <XAxis dataKey="m" stroke="var(--crm-muted)" tick={{fill:'var(--crm-muted)', fontSize:10}} axisLine={false} tickLine={false}/>
                <YAxis yAxisId="rev" stroke="var(--crm-muted)" tick={{fill:'var(--crm-muted)', fontSize:10}} axisLine={false} tickLine={false} tickFormatter={v=> isHrWorkspace ? String(v) : `$${v>=1000?(v/1000).toFixed(0)+'k':v}`}/>
                <YAxis yAxisId="cnt" orientation="right" stroke="var(--crm-muted)" tick={{fill:'var(--crm-muted)', fontSize:10}} axisLine={false} tickLine={false}/>
                <RechartsTooltip contentStyle={{backgroundColor:'var(--crm-surface)', borderColor:'var(--crm-border)', color:'var(--crm-text)', borderRadius:'0.75rem', fontSize:'11px'}}/>
                <Area yAxisId="rev" type="monotone" dataKey="won" name={isHrWorkspace ? "Active Headcount" : "Won ($)"} stroke={PALETTE.emerald} strokeWidth={2.5} fill="url(#cgW)" animationDuration={1400}/>
                <Area yAxisId="rev" type="monotone" dataKey="pipe" name={isHrWorkspace ? "Present Today" : "Pipeline ($)"} stroke={PALETTE.violet} strokeWidth={2} fill="url(#cgP)" animationDuration={1600}/>
                <Line yAxisId="cnt" type="monotone" dataKey="dcnt" name={isHrWorkspace ? "Leave Requests" : "Deal Count"} stroke={PALETTE.amber} strokeWidth={2.5} dot={{fill:PALETTE.amber, r:4, strokeWidth:0}} animationDuration={1800}/>
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
        
        {/* Deal Probability Matrix (HR Department Telemetry Matrix in HR mode) */}
        <div className="col-span-12 lg:col-span-5 bg-crm-surface border border-crm-border rounded-2xl p-5 shadow-xl h-[340px] flex flex-col">
          <div className="mb-3">
            <h3 className="text-sm font-extrabold text-crm-text flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-cyan-400"/>
              {isHrWorkspace ? 'Department Telemetry Matrix' : 'Deal Probability Matrix'}
            </h3>
            <p className="text-[11px] text-crm-muted">
              {isHrWorkspace ? 'Live departments by headcount vs attendance probability' : 'Live deals by value vs closing probability'}
            </p>
          </div>
          <div className="flex-1 min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={isHrWorkspace ? hrDeptMatrixData : topDealsForChart} margin={{top:10, right:10, bottom:20, left:0}}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--crm-border)" vertical={false}/>
                <XAxis dataKey="name" stroke="var(--crm-muted)" tick={{fill:'var(--crm-muted)', fontSize:10}} angle={-45} textAnchor="end" height={60} interval={0}/>
                <YAxis yAxisId="left" stroke="var(--crm-muted)" tick={{fill:'var(--crm-muted)', fontSize:9}} tickFormatter={v=> isHrWorkspace ? String(v) : `$${v>=1000?(v/1000).toFixed(0)+'k':v}`}/>
                <YAxis yAxisId="right" orientation="right" domain={[0,100]} stroke="var(--crm-muted)" tick={{fill:'var(--crm-muted)', fontSize:9}} tickFormatter={v=>`${v}%`}/>
                <RechartsTooltip contentStyle={{backgroundColor:'var(--crm-surface)', borderColor:'var(--crm-border)', color:'var(--crm-text)', borderRadius:'0.75rem', fontSize:'11px'}}/>
                <Bar yAxisId="left" dataKey="value" name={isHrWorkspace ? "Headcount" : "Value ($)"} fill={PALETTE.violet} radius={[4,4,0,0]} animationDuration={1400}>
                  {(isHrWorkspace ? hrDeptMatrixData : topDealsForChart).map((d: any, i: number) => (
                    <Cell key={i} fill={stageColorMap[d.stage]||PALETTE.blue} style={{filter:`drop-shadow(0 0 4px ${stageColorMap[d.stage]||PALETTE.blue}60)`}} />
                  ))}
                </Bar>
                <Line yAxisId="right" type="monotone" dataKey="prob" name={isHrWorkspace ? "Attendance (%)" : "Probability (%)"} stroke={PALETTE.amber} strokeWidth={3} dot={{r: 4, fill: PALETTE.amber, strokeWidth: 2, stroke: 'var(--crm-surface)'}} animationDuration={1400} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* ══ ROW 4: Radar, Donut, Performers ══ */}
      <div className="grid grid-cols-12 gap-5">
        <div className="col-span-12 sm:col-span-6 lg:col-span-4 bg-crm-surface border border-crm-border rounded-2xl p-5 shadow-xl h-[340px] flex flex-col">
          <h3 className="text-sm font-extrabold text-crm-text flex items-center gap-2 mb-3">
            <Activity className="w-4 h-4 text-amber-400"/>
            {isHrWorkspace ? 'HR Health Radar' : 'CRM Health Radar'}
          </h3>
          <div className="flex-1 min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="75%" data={isHrWorkspace ? hrRadarData : crmRadarData}>
                <PolarGrid stroke="var(--crm-border)"/>
                <PolarAngleAxis dataKey="subject" tick={{fill:'var(--crm-muted)', fontSize:9}}/>
                <Radar name="Performance" dataKey="A" stroke={PALETTE.violet} fill={PALETTE.violet} fillOpacity={0.3} strokeWidth={2}/>
                <RechartsTooltip contentStyle={{backgroundColor:'var(--crm-surface)', borderColor:'var(--crm-border)', color:'var(--crm-text)', borderRadius:'0.5rem', fontSize:'11px'}}/>
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="col-span-12 sm:col-span-6 lg:col-span-4 bg-crm-surface border border-crm-border rounded-2xl p-5 shadow-xl h-[340px] flex flex-col">
          <h3 className="text-sm font-extrabold text-crm-text flex items-center gap-2 mb-2">
            <PieIcon className="w-4 h-4 text-purple-400"/>
            {isHrWorkspace ? 'Gender Distribution' : 'Lead Acquisition Mix'}
          </h3>
          <div className="flex-1 min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={isHrWorkspace ? hrGenderData : crmSourceData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={5} dataKey="value" animationDuration={1400}>
                  {(isHrWorkspace ? hrGenderData : crmSourceData).map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} style={{filter:`drop-shadow(0 0 3px ${PIE_COLORS[i % PIE_COLORS.length]}60)`}} />)}
                </Pie>
                <RechartsTooltip contentStyle={{backgroundColor:'var(--crm-surface)', borderColor:'var(--crm-border)', color:'var(--crm-text)', borderRadius:'0.5rem', fontSize:'11px'}}/>
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-2 mt-2">
            {(isHrWorkspace ? hrGenderData : crmSourceData).slice(0,4).map((s,i) => (
              <div key={s.name} className="flex items-center gap-2 text-[10px]">
                <div className="w-2.5 h-2.5 rounded-full" style={{backgroundColor: PIE_COLORS[i]}}/>
                <span className="text-crm-muted flex-1">{s.name}</span>
                <span className="font-bold text-crm-text">{s.value}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="col-span-12 lg:col-span-4 bg-crm-surface border border-crm-border rounded-2xl p-5 shadow-xl h-[340px] flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-extrabold text-crm-text flex items-center gap-2">
              <Award className="w-4 h-4 text-emerald-400"/>
              {isHrWorkspace ? 'HR Department Leads' : 'Top Closers'}
            </h3>
            <span className="text-[10px] text-crm-muted">Leaderboard</span>
          </div>
          <div className="flex-1 overflow-y-auto space-y-3 custom-scrollbar pr-2">
            {(!isHrWorkspace ? [
              {userName: 'Jeevan Patil', deals: '5 deals closed', rev: '$320,000', img: 'https://i.pravatar.cc/100?img=11'},
              {userName: 'Sarah Chen', deals: '4 deals closed', rev: '$210,000', img: 'https://i.pravatar.cc/100?img=5'},
              {userName: 'Alex Morgan', deals: '3 deals closed', rev: '$145,000', img: 'https://i.pravatar.cc/100?img=12'},
              {userName: 'Priya Sharma', deals: '2 deals closed', rev: '$90,000', img: 'https://i.pravatar.cc/100?img=9'},
            ] : [
              {userName: 'Jeevan Patil', deals: 'HR Lead • Eng Dept', rev: '98% SLA', img: 'https://i.pravatar.cc/100?img=11'},
              {userName: 'Sarah Chen', deals: 'HR Exec • Sales Dept', rev: '96% SLA', img: 'https://i.pravatar.cc/100?img=5'},
              {userName: 'Alex Morgan', deals: 'Talent Lead • HR Dept', rev: '95% SLA', img: 'https://i.pravatar.cc/100?img=12'},
              {userName: 'Priya Sharma', deals: 'Ops Lead • Ops Dept', rev: '99% SLA', img: 'https://i.pravatar.cc/100?img=9'},
            ]).map((u, i) => (
              <div key={u.userName} className="p-3 rounded-xl bg-crm-surface/40 border border-crm-border/60 flex items-center gap-3">
                <div className="relative">
                  <img src={u.img} alt={u.userName} className="w-10 h-10 rounded-full border-2 border-crm-border"/>
                  <div className={clsx('absolute -bottom-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-extrabold', 
                    i===0 ? 'bg-amber-400 text-amber-900' : i===1 ? 'bg-slate-300 text-slate-800' : i===2 ? 'bg-orange-400 text-orange-950' : 'bg-crm-surface text-crm-muted border border-crm-border'
                  )}>{i+1}</div>
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-xs font-bold text-crm-text truncate">{u.userName}</h4>
                  <p className="text-[10px] text-crm-muted">{u.deals}</p>
                </div>
                <div className="text-right">
                  <div className="text-xs font-extrabold text-emerald-400">{u.rev}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      
    </div>
  );
};

