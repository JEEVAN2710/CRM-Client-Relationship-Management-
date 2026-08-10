import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend 
} from 'recharts';
import { 
  TrendingUp, BarChart3, PieChart as PieIcon, 
  Filter, ArrowUpRight, ArrowDownRight
} from 'lucide-react';

const revenueTrendData = [
  { month: 'Jan', revenue: 45000, target: 40000, deals: 5 },
  { month: 'Feb', revenue: 62000, target: 50000, deals: 8 },
  { month: 'Mar', revenue: 88000, target: 75000, deals: 11 },
  { month: 'Apr', revenue: 74000, target: 70000, deals: 9 },
  { month: 'May', revenue: 105000, target: 90000, deals: 14 },
  { month: 'Jun', revenue: 130000, target: 110000, deals: 18 },
  { month: 'Jul', revenue: 165000, target: 140000, deals: 22 },
];

const pipelineStageData = [
  { stage: 'Prospecting', count: 12, value: 120000, color: '#3B82F6' },
  { stage: 'Proposal', count: 8, value: 95000, color: '#6366F1' },
  { stage: 'Negotiation', count: 5, value: 140000, color: '#F59E0B' },
  { stage: 'Closed Won', count: 14, value: 250000, color: '#10B981' },
  { stage: 'Closed Lost', count: 3, value: 35000, color: '#EF4444' },
];

const leadSourceData = [
  { name: 'Website Organic', value: 35, color: '#5B7FFF' },
  { name: 'LinkedIn Outreach', value: 25, color: '#10B981' },
  { name: 'Referrals & Partners', value: 20, color: '#F59E0B' },
  { name: 'Email Campaigns', value: 12, color: '#8B5CF6' },
  { name: 'Events & Webinars', value: 8, color: '#EC4899' },
];

export const AnalyticsPage: React.FC = () => {
  const [metricView, setMetricView] = useState<'revenue' | 'pipeline' | 'sources'>('revenue');
  const [timeframe, setTimeframe] = useState('q3');

  const kpis = [
    { label: 'Avg Deal Size', val: '$48,250', change: '+12.4%', isPositive: true, sub: 'vs last quarter' },
    { label: 'Win Rate', val: '72%', change: '+5.1%', isPositive: true, sub: 'lead conversion' },
    { label: 'Avg Sales Cycle', val: '38 Days', change: '-4 Days', isPositive: true, sub: 'faster velocity' },
    { label: 'Lead Conversion', val: '28.5%', change: '+3.2%', isPositive: true, sub: 'qualified leads' },
  ];

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-crm-card p-5 border border-crm-border rounded-2xl shadow-xl">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-crm-primary/10 text-crm-primary">
              <TrendingUp className="w-5 h-5" />
            </span>
            <h1 className="text-2xl font-black text-crm-text tracking-tight">Advanced CRM Analytics</h1>
          </div>
          <p className="text-crm-muted text-xs mt-1">Deep-dive breakdown of conversion velocity, pipeline distribution, and revenue growth</p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-crm-surface border border-crm-border rounded-xl px-3 py-1.5 text-xs text-crm-text">
            <Filter className="w-3.5 h-3.5 text-crm-primary" />
            <select 
              value={timeframe} 
              onChange={(e) => setTimeframe(e.target.value)}
              className="bg-transparent font-semibold focus:outline-none cursor-pointer"
            >
              <option value="q1" className="bg-crm-surface">Q1 Performance</option>
              <option value="q2" className="bg-crm-surface">Q2 Performance</option>
              <option value="q3" className="bg-crm-surface">Q3 Current</option>
              <option value="ytd" className="bg-crm-surface">Year to Date</option>
            </select>
          </div>
        </div>
      </div>

      {/* Top 4 Key Performance Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi, idx) => (
          <motion.div
            key={kpi.label}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, delay: idx * 0.05 }}
            className="crm-card p-4 border border-crm-border flex flex-col justify-between"
          >
            <div className="flex items-center justify-between text-crm-muted mb-2">
              <span className="text-xs font-extrabold uppercase tracking-wider">{kpi.label}</span>
              <span className={`flex items-center text-[10px] font-bold px-1.5 py-0.5 rounded border ${
                kpi.isPositive ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400' : 'bg-red-500/15 border-red-500/30 text-red-400'
              }`}>
                {kpi.isPositive ? <ArrowUpRight className="w-3 h-3 mr-0.5" /> : <ArrowDownRight className="w-3 h-3 mr-0.5" />}
                {kpi.change}
              </span>
            </div>
            <div>
              <p className="text-2xl font-black text-crm-text">{kpi.val}</p>
              <p className="text-[10px] text-crm-muted mt-1 font-semibold">{kpi.sub}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Chart View Switcher */}
      <div className="flex items-center gap-2 border-b border-crm-border/60 pb-3">
        <button
          onClick={() => setMetricView('revenue')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-extrabold transition-all ${
            metricView === 'revenue' ? 'bg-crm-primary text-white shadow-lg shadow-crm-primary/20' : 'bg-crm-card text-crm-muted hover:text-white border border-crm-border'
          }`}
        >
          <TrendingUp className="w-4 h-4" /> Revenue & Forecast
        </button>
        <button
          onClick={() => setMetricView('pipeline')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-extrabold transition-all ${
            metricView === 'pipeline' ? 'bg-crm-primary text-white shadow-lg shadow-crm-primary/20' : 'bg-crm-card text-crm-muted hover:text-white border border-crm-border'
          }`}
        >
          <BarChart3 className="w-4 h-4" /> Pipeline Health by Stage
        </button>
        <button
          onClick={() => setMetricView('sources')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-extrabold transition-all ${
            metricView === 'sources' ? 'bg-crm-primary text-white shadow-lg shadow-crm-primary/20' : 'bg-crm-card text-crm-muted hover:text-white border border-crm-border'
          }`}
        >
          <PieIcon className="w-4 h-4" /> Lead Acquisition Sources
        </button>
      </div>

      {/* Main Dynamic Chart Container */}
      <motion.div 
        key={metricView}
        initial={{ opacity: 0, y: 15 }} 
        animate={{ opacity: 1, y: 0 }} 
        transition={{ duration: 0.3 }}
        className="crm-card p-6 border border-crm-border space-y-4"
      >
        {metricView === 'revenue' && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-extrabold text-crm-text">Revenue Growth vs Target ($)</h3>
                <p className="text-xs text-crm-muted">Actual closed revenue compared against target goals</p>
              </div>
              <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-3 py-1 rounded-full">
                +18.5% Above Target
              </span>
            </div>
            <div className="h-[340px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={revenueTrendData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#5B7FFF" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#5B7FFF" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorTgt" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10B981" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--crm-border)" vertical={false} />
                  <XAxis dataKey="month" stroke="#A3A8B8" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#A3A8B8" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `$${v/1000}k`} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'var(--crm-surface)', borderColor: 'var(--crm-border)', borderRadius: '0.75rem', color: '#fff' }}
                    formatter={(val: any) => [`$${Number(val || 0).toLocaleString()}`, '']}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px', color: '#A3A8B8' }} />
                  <Area type="monotone" name="Actual Revenue" dataKey="revenue" stroke="#5B7FFF" strokeWidth={3} fillOpacity={1} fill="url(#colorRev)" />
                  <Area type="monotone" name="Target Goal" dataKey="target" stroke="#10B981" strokeWidth={2} strokeDasharray="4 4" fillOpacity={1} fill="url(#colorTgt)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {metricView === 'pipeline' && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-extrabold text-crm-text">Pipeline Value Distribution ($)</h3>
                <p className="text-xs text-crm-muted">Monetary deal volume by active pipeline stage</p>
              </div>
              <span className="text-xs font-bold text-crm-primary bg-crm-primary/10 border border-crm-primary/30 px-3 py-1 rounded-full">
                $640,000 Total Value
              </span>
            </div>
            <div className="h-[340px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={pipelineStageData} margin={{ top: 10, right: 30, left: 10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--crm-border)" vertical={false} />
                  <XAxis dataKey="stage" stroke="#A3A8B8" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#A3A8B8" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `$${v/1000}k`} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'var(--crm-surface)', borderColor: 'var(--crm-border)', borderRadius: '0.75rem', color: '#fff' }}
                    formatter={(val: any) => [`$${Number(val || 0).toLocaleString()}`, 'Value']}
                  />
                  <Bar dataKey="value" name="Deal Value ($)" radius={[6, 6, 0, 0]} barSize={45}>
                    {pipelineStageData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {metricView === 'sources' && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-extrabold text-crm-text">Lead Generation Sources (%)</h3>
                <p className="text-xs text-crm-muted">Channel acquisition breakdown across incoming leads</p>
              </div>
              <span className="text-xs font-bold text-purple-400 bg-purple-500/10 border border-purple-500/30 px-3 py-1 rounded-full">
                5 Primary Channels
              </span>
            </div>
            <div className="h-[340px] flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={leadSourceData}
                    cx="50%"
                    cy="50%"
                    innerRadius={70}
                    outerRadius={110}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {leadSourceData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'var(--crm-surface)', borderColor: 'var(--crm-border)', borderRadius: '0.75rem', color: '#fff' }}
                    formatter={(val: any) => [`${val}%`, 'Share']}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px', color: '#A3A8B8' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </motion.div>

    </div>
  );
};
