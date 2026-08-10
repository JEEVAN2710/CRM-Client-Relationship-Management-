import React, { useEffect, useState } from 'react';
import {
  TrendingUp, Target, Briefcase, Award, CheckSquare,
  Activity, ArrowUpRight, ArrowDownRight,
  DollarSign, BarChart3, Clock,
  PieChart as PieIcon, Users, UserCheck, Calendar,
  Folder, AlertTriangle, CheckCircle, TrendingDown, Layout
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import clsx from 'clsx';
import {
  Area, XAxis, YAxis, CartesianGrid,
  Tooltip as RechartsTooltip, ResponsiveContainer,
  ComposedChart, Line, Bar, RadarChart, PolarGrid, PolarAngleAxis, Radar,
  PieChart, Pie, Cell
} from 'recharts';
import { projectService } from '../features/project/services/projectService';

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

export const ProjectDashboard2Page: React.FC = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await projectService.getDashboardStats();
        setStats(data);
      } catch (error) {
        console.error("Failed to fetch dashboard stats", error);
        // Fallback data if backend is down
        setStats({
          total: 24,
          active: 12,
          completed: 8,
          delayed: 3,
          atRisk: 1,
          chartData: [
            { name: 'Jan', projects: 4 },
            { name: 'Feb', projects: 6 },
            { name: 'Mar', projects: 8 },
            { name: 'Apr', projects: 5 },
            { name: 'May', projects: 9 },
            { name: 'Jun', projects: 12 },
          ]
        });
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  // PM KPI Calculations
  const totalProjects = stats?.total || 24;
  const activeProjects = stats?.active || 12;
  const completedProjects = stats?.completed || 8;
  const atRiskProjects = stats?.atRisk || 1;
  const overdueProjects = stats?.delayed || 3;

  // PM Trajectory Data
  const pmTrajectoryData = [
    { m: 'Mar', won: 10, pipe: 9, dcnt: 1 },
    { m: 'Apr', won: 12, pipe: 11, dcnt: 2 },
    { m: 'May', won: 13, pipe: 12, dcnt: 1 },
    { m: 'Jun', won: 14, pipe: 13, dcnt: 3 },
    { m: 'Jul', won: 18, pipe: 13, dcnt: 2 },
    { m: 'Aug', won: totalProjects, pipe: activeProjects, dcnt: completedProjects },
  ];

  // PM Matrix Data
  const pmMatrixData = [
    { name: 'Website Redesign', value: 45000, prob: 95, stage: 'ACTIVE' },
    { name: 'Mobile App', value: 80000, prob: 60, stage: 'ACTIVE' },
    { name: 'Cloud Migration', value: 120000, prob: 40, stage: 'ACTIVE' },
    { name: 'Marketing Campaign', value: 25000, prob: 75, stage: 'ACTIVE' },
    { name: 'Security Audit', value: 15000, prob: 100, stage: 'ACTIVE' }
  ];

  // Radar Data
  const pmRadarData = [
    { subject: 'Velocity', A: 85 },
    { subject: 'Quality', A: 92 },
    { subject: 'Scope', A: 78 },
    { subject: 'Budget', A: 88 },
    { subject: 'Time', A: 75 },
    { subject: 'Resources', A: 90 },
  ];

  // Donut Data
  const pmTypeData = [
    { name: 'Development', value: 12 },
    { name: 'Design', value: 5 },
    { name: 'Marketing', value: 4 },
    { name: 'Infrastructure', value: 3 },
  ];

  const stageColorMap: Record<string, string> = {
    ACTIVE: PALETTE.blue,
  };

  if (loading) return <div className="p-6 text-crm-text">Loading dashboard...</div>;

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* ══ ROW 1: Sparkline KPI Cards ══ */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        <SparkKpiCard label="Total Projects" rawValue={totalProjects} display={String(totalProjects)} icon={<Folder className="w-5 h-5"/>} color={PALETTE.violet} trend={12} sparkData={[10, 15, 18, 22, totalProjects]} onClick={() => navigate('/projects')} />
        <SparkKpiCard label="Active Projects" rawValue={activeProjects} display={String(activeProjects)} icon={<Activity className="w-5 h-5"/>} color={PALETTE.emerald} trend={5} sparkData={[5, 8, 10, 11, activeProjects]} onClick={() => navigate('/projects')} />
        <SparkKpiCard label="Completed Projects" rawValue={completedProjects} display={String(completedProjects)} icon={<CheckCircle className="w-5 h-5"/>} color={PALETTE.cyan} trend={8} sparkData={[2, 4, 5, 7, completedProjects]} onClick={() => navigate('/projects')} />
        <SparkKpiCard label="At Risk" rawValue={atRiskProjects} display={String(atRiskProjects)} icon={<AlertTriangle className="w-5 h-5"/>} color={PALETTE.amber} trend={-2} sparkData={[1, 3, 2, 2, atRiskProjects]} onClick={() => navigate('/projects')} />
        <SparkKpiCard label="Overdue" rawValue={overdueProjects} display={String(overdueProjects)} icon={<Clock className="w-5 h-5"/>} color={PALETTE.rose} trend={-4} sparkData={[2, 4, 3, 4, overdueProjects]} onClick={() => navigate('/projects')} />
      </div>

      {/* ══ ROW 2: SEGMENTED GAUGES (SPEEDOMETERS) ══ */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-crm-surface border border-crm-border rounded-2xl shadow-xl flex items-center justify-center overflow-hidden">
          <SegmentedGauge 
            title="Budget Utilization" 
            value={78} max={100} 
            valueDisplay="78%" subtext="Of Allocated Budget" 
          />
        </div>
        <div className="bg-crm-surface border border-crm-border rounded-2xl shadow-xl flex items-center justify-center overflow-hidden">
          <SegmentedGauge 
            title="Schedule Variance" 
            value={92} max={100} 
            valueDisplay="92%" subtext="On-time Delivery Rate" 
          />
        </div>
        <div className="bg-crm-surface border border-crm-border rounded-2xl shadow-xl flex items-center justify-center overflow-hidden">
          <SegmentedGauge 
            title="Resource Allocation" 
            value={85} max={100} 
            valueDisplay="85%" subtext="Optimal Capacity: 80-90%" 
          />
        </div>
      </div>

      {/* ══ ROW 3: Composed Chart & Scatter Plot ══ */}
      <div className="grid grid-cols-12 gap-5">
        <div className="col-span-12 lg:col-span-7 bg-crm-surface border border-crm-border rounded-2xl p-5 shadow-xl h-[340px] flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-sm font-extrabold text-crm-text flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-violet-400"/>
                Task Completion Trend
              </h3>
              <p className="text-[11px] text-crm-muted">
                Completed vs Planned tasks over time
              </p>
            </div>
            <div className="flex items-center gap-3 text-[10px] font-bold">
              <span className="flex items-center gap-1 text-emerald-400">
                <span className="w-2 h-2 rounded-full bg-emerald-400"/>
                Completed
              </span>
              <span className="flex items-center gap-1 text-violet-400">
                <span className="w-2 h-2 rounded-full bg-violet-400"/>
                Planned
              </span>
              <span className="flex items-center gap-1 text-amber-400">
                <span className="w-2 h-2 rounded-full bg-amber-400"/>
                Issues
              </span>
            </div>
          </div>
          <div className="flex-1 min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={pmTrajectoryData}>
                <defs>
                  <linearGradient id="cgW" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={PALETTE.emerald} stopOpacity={0.4}/><stop offset="95%" stopColor={PALETTE.emerald} stopOpacity={0}/></linearGradient>
                  <linearGradient id="cgP" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={PALETTE.violet} stopOpacity={0.25}/><stop offset="95%" stopColor={PALETTE.violet} stopOpacity={0}/></linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--crm-border)" vertical={false}/>
                <XAxis dataKey="m" stroke="var(--crm-muted)" tick={{fill:'var(--crm-muted)', fontSize:10}} axisLine={false} tickLine={false}/>
                <YAxis yAxisId="rev" stroke="var(--crm-muted)" tick={{fill:'var(--crm-muted)', fontSize:10}} axisLine={false} tickLine={false}/>
                <YAxis yAxisId="cnt" orientation="right" stroke="var(--crm-muted)" tick={{fill:'var(--crm-muted)', fontSize:10}} axisLine={false} tickLine={false}/>
                <RechartsTooltip contentStyle={{backgroundColor:'var(--crm-surface)', borderColor:'var(--crm-border)', color:'var(--crm-text)', borderRadius:'0.75rem', fontSize:'11px'}}/>
                <Area yAxisId="rev" type="monotone" dataKey="won" name="Completed" stroke={PALETTE.emerald} strokeWidth={2.5} fill="url(#cgW)" animationDuration={1400}/>
                <Area yAxisId="rev" type="monotone" dataKey="pipe" name="Planned" stroke={PALETTE.violet} strokeWidth={2} fill="url(#cgP)" animationDuration={1600}/>
                <Line yAxisId="cnt" type="monotone" dataKey="dcnt" name="Issues" stroke={PALETTE.amber} strokeWidth={2.5} dot={{fill:PALETTE.amber, r:4, strokeWidth:0}} animationDuration={1800}/>
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
        
        {/* Project Value Matrix */}
        <div className="col-span-12 lg:col-span-5 bg-crm-surface border border-crm-border rounded-2xl p-5 shadow-xl h-[340px] flex flex-col">
          <div className="mb-3">
            <h3 className="text-sm font-extrabold text-crm-text flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-cyan-400"/>
              Project Value & Risk Matrix
            </h3>
            <p className="text-[11px] text-crm-muted">
              Projects by budget vs success probability
            </p>
          </div>
          <div className="flex-1 min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={pmMatrixData} margin={{top:10, right:10, bottom:20, left:0}}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--crm-border)" vertical={false}/>
                <XAxis dataKey="name" stroke="var(--crm-muted)" tick={{fill:'var(--crm-muted)', fontSize:10}} angle={-45} textAnchor="end" height={60} interval={0}/>
                <YAxis yAxisId="left" stroke="var(--crm-muted)" tick={{fill:'var(--crm-muted)', fontSize:9}} tickFormatter={v=> `$${v>=1000?(v/1000).toFixed(0)+'k':v}`}/>
                <YAxis yAxisId="right" orientation="right" domain={[0,100]} stroke="var(--crm-muted)" tick={{fill:'var(--crm-muted)', fontSize:9}} tickFormatter={v=>`${v}%`}/>
                <RechartsTooltip contentStyle={{backgroundColor:'var(--crm-surface)', borderColor:'var(--crm-border)', color:'var(--crm-text)', borderRadius:'0.75rem', fontSize:'11px'}}/>
                <Bar yAxisId="left" dataKey="value" name="Budget ($)" fill={PALETTE.violet} radius={[4,4,0,0]} animationDuration={1400}>
                  {pmMatrixData.map((d: any, i: number) => (
                    <Cell key={i} fill={stageColorMap[d.stage]||PALETTE.blue} style={{filter:`drop-shadow(0 0 4px ${stageColorMap[d.stage]||PALETTE.blue}60)`}} />
                  ))}
                </Bar>
                <Line yAxisId="right" type="monotone" dataKey="prob" name="Success Prob (%)" stroke={PALETTE.amber} strokeWidth={3} dot={{r: 4, fill: PALETTE.amber, strokeWidth: 2, stroke: 'var(--crm-surface)'}} animationDuration={1400} />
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
            Project Health Radar
          </h3>
          <div className="flex-1 min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="75%" data={pmRadarData}>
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
            Projects by Type
          </h3>
          <div className="flex-1 min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pmTypeData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={5} dataKey="value" animationDuration={1400}>
                  {pmTypeData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} style={{filter:`drop-shadow(0 0 3px ${PIE_COLORS[i % PIE_COLORS.length]}60)`}} />)}
                </Pie>
                <RechartsTooltip contentStyle={{backgroundColor:'var(--crm-surface)', borderColor:'var(--crm-border)', color:'var(--crm-text)', borderRadius:'0.5rem', fontSize:'11px'}}/>
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-2 mt-2">
            {pmTypeData.slice(0,4).map((s,i) => (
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
              Top Performers
            </h3>
            <span className="text-[10px] text-crm-muted">Leaderboard</span>
          </div>
          <div className="flex-1 overflow-y-auto space-y-3 custom-scrollbar pr-2">
            {[
              {userName: 'Jeevan Patil', deals: 'Lead Engineer', rev: '98% Tasks', img: 'https://i.pravatar.cc/100?img=11'},
              {userName: 'Sarah Chen', deals: 'Product Manager', rev: '96% Tasks', img: 'https://i.pravatar.cc/100?img=5'},
              {userName: 'Alex Morgan', deals: 'UX Designer', rev: '95% Tasks', img: 'https://i.pravatar.cc/100?img=12'},
              {userName: 'Priya Sharma', deals: 'QA Tester', rev: '99% Tasks', img: 'https://i.pravatar.cc/100?img=9'},
            ].map((u, i) => (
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

export default ProjectDashboard2Page;

