import React from 'react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, ResponsiveContainer,
  BarChart, Bar, Cell, PieChart, Pie, RadialBarChart, RadialBar
} from 'recharts';
import { Globe, ChevronDown } from 'lucide-react';
import { ProductivityOverview } from '../features/workspace/components/ProductivityOverview';

const barData = [
  { name: 'Leads', value: 80, fill: 'url(#barOrange)' },
  { name: 'Deals', value: 95, fill: 'url(#barPink)' },
  { name: 'Won', value: 65, fill: 'url(#barBlue)' },
];

const areaData = [
  { name: 'Jan', u: 10, v: 5 },
  { name: 'Feb', u: 15, v: 10 },
  { name: 'Mar', u: 25, v: 20 },
  { name: 'Apr', u: 40, v: 35 },
  { name: 'May', u: 65, v: 55 },
  { name: 'Jun', u: 95, v: 80 },
];

const radialData = [
  { name: 'Enterprise', value: 84, fill: '#ec4899' },
  { name: 'Mid-Market', value: 78, fill: '#8b5cf6' },
  { name: 'SMB', value: 61, fill: '#3b82f6' },
];

const miniBarData = [
  { name: 'Mon', value: 40, pv: 60 },
  { name: 'Tue', value: 30, pv: 45 },
  { name: 'Wed', value: 70, pv: 90 },
  { name: 'Thu', value: 25, pv: 50 },
  { name: 'Fri', value: 60, pv: 75 },
  { name: 'Sat', value: 35, pv: 40 },
];

export const Dashboard3Page: React.FC = () => {
  return (
    <div className="min-h-screen bg-crm-bg text-crm-text p-6 font-sans">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* --- LEFT COLUMN --- */}
        <div className="space-y-8">
          
          {/* Top Bar Chart */}
          <div className="h-48 relative">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} margin={{ top: 0, right: 0, left: 0, bottom: 20 }}>
                <defs>
                  <linearGradient id="barOrange" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#f97316" />
                    <stop offset="100%" stopColor="#ec4899" />
                  </linearGradient>
                  <linearGradient id="barPink" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#d946ef" />
                    <stop offset="100%" stopColor="#8b5cf6" />
                  </linearGradient>
                  <linearGradient id="barBlue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3b82f6" />
                    <stop offset="100%" stopColor="#6366f1" />
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" axisLine={{ stroke: '#ffffff30' }} tickLine={false} tick={{ fill: '#fff', fontWeight: 'bold' }} />
                <Bar dataKey="value" radius={[4, 4, 0, 0]} maxBarSize={30}>
                  {barData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Sliders */}
          <div className="space-y-6 pt-4">
            {[
              { label: 'Email Open Rate', pct: '17%', color: 'from-pink-500 to-purple-500', thumb: 'bg-pink-500', w: '17%' },
              { label: 'Call Connects', pct: '64%', color: 'from-orange-500 to-red-500', thumb: 'bg-orange-500', w: '64%' },
              { label: 'Meeting Rate', pct: '37%', color: 'from-blue-400 to-indigo-500', thumb: 'bg-blue-400', w: '37%' },
            ].map((s, i) => (
              <div key={i} className="flex items-center gap-4">
                <span className="text-xs text-crm-muted w-24 truncate">{s.label}</span>
                <div className="flex-1 h-1.5 bg-crm-surface rounded-full relative">
                  <div className={`absolute left-0 top-0 h-full rounded-full bg-gradient-to-r ${s.color}`} style={{ width: s.w }}></div>
                  <div className={`absolute top-1/2 -translate-y-1/2 w-4 h-4 rounded-full ${s.thumb} shadow-[0_0_10px_rgba(255,255,255,0.5)]`} style={{ left: `calc(${s.w} - 8px)` }}></div>
                </div>
                <span className="text-sm font-bold w-8 text-right">{s.pct}</span>
              </div>
            ))}
          </div>

          {/* Area Chart */}
          <div className="h-48 pt-6">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={areaData} margin={{ top: 0, right: 0, left: -25, bottom: 0 }}>
                <defs>
                  <linearGradient id="areaV" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.8}/>
                    <stop offset="100%" stopColor="#8b5cf6" stopOpacity={0.1}/>
                  </linearGradient>
                  <linearGradient id="areaU" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.5}/>
                    <stop offset="100%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ffffff15" />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#ffffff50', fontSize: 10 }} />
                <Area type="monotone" dataKey="u" stroke="#3b82f6" strokeWidth={2} fill="url(#areaU)" />
                <Area type="monotone" dataKey="v" stroke="#8b5cf6" strokeWidth={2} fill="url(#areaV)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Mini Donuts */}
          <div className="grid grid-cols-4 gap-2 pt-6">
            {[
              { val: 61, color: '#f97316', label: 'New Leads' },
              { val: 41, color: '#3b82f6', label: 'Proposals' },
              { val: 23, color: '#f97316', label: 'Negotiation' },
              { val: 38, color: '#8b5cf6', label: 'Closed Won' },
            ].map((d, i) => (
              <div key={i} className="flex flex-col items-center">
                <div className="w-16 h-16 relative">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={[{ value: d.val }, { value: 100 - d.val }]} cx="50%" cy="50%" innerRadius={22} outerRadius={30} dataKey="value" stroke="none">
                        <Cell fill={d.color} />
                        <Cell fill="#ffffff15" />
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="absolute inset-0 flex items-center justify-center text-xs font-bold">{d.val}%</div>
                </div>
                <div className="text-[9px] text-crm-muted text-center mt-2 leading-tight">{d.label.replace(' ', '\n')}</div>
              </div>
            ))}
          </div>
        </div>

        {/* --- MIDDLE COLUMN --- */}
        <div className="space-y-8 border-x border-[#ffffff10] px-4 lg:px-8">
          
          {/* Half Gauges */}
          <div className="grid grid-cols-2 gap-4 pt-4">
            <div className="flex flex-col items-center">
              <div className="w-24 h-16 relative">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={[{ value: 50 }, { value: 50 }]} cx="50%" cy="100%" startAngle={180} endAngle={0} innerRadius={35} outerRadius={45} dataKey="value" stroke="none">
                      <Cell fill="#d946ef" />
                      <Cell fill="#ffffff15" />
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute bottom-0 left-0 right-0 text-center text-lg font-bold">50%</div>
              </div>
              <p className="text-[10px] text-crm-muted text-center mt-2">Monthly Target<br/>Attainment</p>
            </div>
            
            <div className="flex flex-col items-center">
              <div className="w-24 h-16 relative">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={[{ value: 29 }, { value: 71 }]} cx="50%" cy="100%" startAngle={180} endAngle={0} innerRadius={35} outerRadius={45} dataKey="value" stroke="none">
                      <Cell fill="#3b82f6" />
                      <Cell fill="#ffffff15" />
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute bottom-0 left-0 right-0 text-center text-lg font-bold">29%</div>
              </div>
              <p className="text-[10px] text-crm-muted text-center mt-2">Quarterly Quota<br/>Completion</p>
            </div>
          </div>

          {/* Mini Bar Chart Overlapping */}
          <div className="h-40 pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={miniBarData} margin={{ top: 0, right: 0, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff15" />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#ffffff50', fontSize: 10 }} />
                <Bar dataKey="pv" fill="#ffffff15" radius={[2, 2, 0, 0]} barSize={15} />
                <Bar dataKey="value" fill="#6366f1" radius={[2, 2, 0, 0]} barSize={15} style={{ transform: 'translateX(-15px)' }} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Number Badges */}
          <div className="flex justify-center gap-6 pt-4">
            <div className="w-20 h-28 bg-crm-surface rounded-full p-2 border border-[#3b82f650] flex flex-col items-center shadow-[0_0_15px_#3b82f640]">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#6366f1] to-[#3b82f6] flex items-center justify-center text-2xl font-light mb-1">Q1</div>
              <p className="text-[7px] text-crm-muted text-center leading-tight">Top Region<br/>Sales</p>
            </div>
            <div className="w-20 h-28 bg-crm-surface rounded-full p-2 border border-[#f9731650] flex flex-col items-center shadow-[0_0_15px_#f9731640]">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#f97316] to-[#ec4899] flex items-center justify-center text-2xl font-light mb-1">Q2</div>
              <p className="text-[7px] text-crm-muted text-center leading-tight">Projected<br/>Growth</p>
            </div>
          </div>
        </div>

        {/* --- RIGHT COLUMN --- */}
        <div className="space-y-8">
          
          <div className="flex gap-4 items-start">
            <div className="flex-1">
              <p className="text-xs text-crm-muted leading-relaxed mb-4">Pipeline health by customer segment and account tier.</p>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-2xl font-bold text-[#8b5cf6]">78%</div>
                  <div className="text-[10px] text-crm-muted">Enterprise Win</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-[#ec4899]">84%</div>
                  <div className="text-[10px] text-crm-muted">Mid-Market Win</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-[#f97316]">31%</div>
                  <div className="text-[10px] text-crm-muted">SMB Churn</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-[#3b82f6]">61%</div>
                  <div className="text-[10px] text-crm-muted">Retention</div>
                </div>
              </div>
            </div>
            <div className="w-32 h-32">
              <ResponsiveContainer width="100%" height="100%">
                <RadialBarChart cx="50%" cy="50%" innerRadius="30%" outerRadius="100%" barSize={8} data={radialData}>
                  <RadialBar background={{ fill: '#ffffff10' }} dataKey="value" cornerRadius={10} />
                </RadialBarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Select & Progress */}
          <div className="space-y-4 pt-6">
            <div className="flex items-center gap-4">
              <button className="flex items-center justify-between w-32 px-3 py-1.5 bg-gradient-to-r from-[#6366f1] to-[#3b82f6] rounded text-sm shadow-[0_0_10px_#3b82f640]">
                Q3 Forecast <ChevronDown className="w-4 h-4" />
              </button>
              <div className="flex-1">
                <div className="text-xs font-bold mb-1">EXPECTED REVENUE</div>
                <div className="h-2 bg-black/10 dark:bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full bg-[#6366f1] w-3/4 rounded-full"></div>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <button className="flex items-center justify-between w-32 px-3 py-1.5 bg-gradient-to-r from-[#f97316] to-[#ec4899] rounded text-sm shadow-[0_0_10px_#ec489940]">
                Team Quota <ChevronDown className="w-4 h-4" />
              </button>
              <div className="flex-1">
                <div className="text-xs font-bold mb-1">ACHIEVEMENT</div>
                <div className="h-2 bg-black/10 dark:bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full bg-[#ec4899] w-2/3 rounded-full"></div>
                </div>
              </div>
            </div>
          </div>

          {/* Globe & Bars */}
          <div className="pt-8">
            <h2 className="text-sm font-bold tracking-widest text-crm-text mb-6 text-center">TERRITORY PERFORMANCE</h2>
            <div className="flex gap-6 items-center">
              <div className="w-32 h-32 rounded-full bg-crm-surface relative flex items-center justify-center overflow-hidden border border-[#3b82f640] shadow-[0_0_15px_#3b82f630]">
                {/* Globe Background Lines */}
                <Globe className="w-32 h-32 text-[#3b82f6] opacity-10 absolute inset-0" strokeWidth={1} />
                
                {/* India Map SVG */}
                <div className="w-24 h-28 relative">
                  <svg viewBox="0 0 400 450" className="w-full h-full text-[#3b82f6] opacity-80" fill="currentColor" stroke="none">
                    <path d="M129.5 24.3c-2.1 1.4-3.5 3.8-3.5 6.2 0 4.8-13.6 15.3-22.3 17.2-2.9.6-6.1.1-7.1-1.2-2.1-2.6-7.8-1-11.2 3.1-2.9 3.4-3.3 5.4-1.9 8.2 2 4.1-1.3 7.8-8.5 9.4-4 .9-6.4 2.8-5.3 4.2.7.9.6 1.7-.3 1.7-2.3 0-14 16.5-16.1 22.8-1.5 4.5.3 10.4 3.7 12 3 1.4 3.1 1.7.9 3.5-3.3 2.7-4 7.6-1.5 9.8 1.4 1.2 1.4 1.4 0 2.2-2.4 1.4-2.8 7.2-.5 8.3 1 .4 1.8 1.4 1.8 2.2 0 .8.8 1.2 1.8.8 1-.4 2.5.4 3.4 1.8 1 1.4 2.5 1.8 3.5.9 2-1.7 5.1 4.5 4.4 8.7-.3 1.9-2 4-3.8 4.7-3.9 1.6-4.9 8.4-1.9 12.5 2.1 3.1 2.3 4.5 1 7.1-3 6-5.8 24.2-4.9 32.1.8 7.3.3 11-1.8 13.9-3.4 4.7-2.3 22.5 1.9 29.8 2.5 4.3 2.7 6.1 1 9.4-1.3 2.6-1.5 4.8-.5 6.6 2.3 4.2.4 9.1-4 10.7-3.6 1.3-4.5 2.9-3.5 6.2.7 2.4.6 4.9-.3 6.9-1.2 2.7-1 4 .5 5.5 1.5 1.5 2.7 1.4 4.9-.3 3.3-2.6 3.6-2.5 5.2 2.3 1.3 3.9 1.9 7 1.6 8.3-.3 1.6 0 3 .7 3.1.7.2 2.2-2.3 3.5-5.6 2-5 3.3-7.5 4.8-9 2-2 2-2.1.2-2.8-2-.8-1.5-1.9 1.6-3.8 3.6-2.1 4.1-1.5 3.4 4.1-.4 3 .3 4.7 2.2 5 3 1.7 8.5 7.9 10 11.2 1.3 2.9.8 8.1-.9 9.8-1.5 1.5-1.5 1.7 0 3 2 1.8 1.7 21.6-.3 23.9-.9 1-1.3 3.3-.9 5 .6 2.8 1 2.9 6.8 1.9 6-1 7.3-.8 11.3 1.9 3.5 2.4 7.6 3.3 10.7 2.4 2.3-.7 5.6-.4 7.5.5 1.8.9 4.3 1.2 5.5.5 1.6-1 3.1-.9 5 .3 1.4.9 3.4 1.7 4.5 1.7 1.1 0 2.8-.7 3.8-1.6 1.4-1.3 3.1-1 7.4 1.4 3.4 1.9 4.9 2 9.2.7 4.2-1.3 4.9-1 8.2 3.8 2.3 3.4 3.7 4 7 3.3 2.5-.5 5.7-.2 7.1.7 1.4.9 3.7 1 5.2.2 2.3-.9 3-.8 2.6.4-.3 1 .6 2 2.1 2.2 1.5.2 3 .9 3.3 1.5.4.7 3 2.2 5.8 3.3 4.7 1.9 4.8 2 3.5 3.3-1 1-.5 1.5 1.8 1.9 3 .5 3.2.1 2-2.4-1-2-.9-3 .3-3 1.5 0 2.2-1.1 1.9-3-.2-1.7 1.3-4.1 3.4-5.3 3.7-2.1 4.3-5 1.8-9.3-1.6-2.8-1.5-3.6.3-5.2 2.1-1.9 1.9-3.8-.5-5.3-2.1-1.3-2.4-2.2-1.2-4.1.9-1.5.8-1.8-.3-1.8-.9 0-2-1.5-2.5-3.3-1-3.6 1.1-7.1 3.7-6 1.7 1 2.1.8 1.4-.7-.7-1.3-.9-3-.4-3.8.5-.7 1.3-2 1.7-2.9.5-.8 1-3.2 1.2-5.3.3-3.6 1.2-4.5 4.1-3.8 3.5.7 6-.4 9.1-4.2 1.4-1.7 3.5-3 4.7-3 2.4 0 2.3-5.5-.2-9-1.7-2.4-1.5-3.8.7-4.3 1.6-.3 3.4-1.6 4-2.9 1.6-3.5 1.4-4.8-.8-6.1-3.1-2.1-3.3-4.6-.5-8.2 2.4-3.1 2.4-3.3 0-6.1-2.3-2.6-2.1-5.6.8-11.8 2-4.2 2.9-7.2 2-6.5-1 1-1.4 1-1.4 0 0-2.3 3.1-6.1 4.2-5.1 1.5 1.5 1.7 1.1 1-1-.4-1.7-.5-4.5-.2-6.2.2-1.6 1.6-4.5 3.1-6.4 2-2.6 2.3-3.7 1.4-5.2-.7-1.2-1-3.4-.6-4.8.4-1.5-.2-3.1-1.5-3.7-1.2-.5-2.2-2.2-2.2-3.6 0-1.8.8-2.6 2.5-2.5 1.4 0 2.2-.6 2-1.6-.3-1 .2-1.9 1.1-1.9 1 0 1.9-1.2 2-2.7.2-1.5 1.1-2.7 2.1-2.7 1 0 1.9-1 2-2.3 0-1.3.9-2.3 2-2.3 1.1 0 2-.9 2-2 0-2.3-10.4-23.3-12.7-25.5-2.2-2.1-2.8-3.7-2.8-7 0-3.3-.6-4.8-2.5-6.6-1.5-1.4-2.8-3.3-2.8-4.2 0-2.1 10.9-16.1 13.9-17.9 2-1.1 3.6-2.9 3.6-4 0-1.2.9-2.2 2.1-2.3 1.5 0 2-2.6 1.1-6.2-1-3.6-1-3.7 1-1.8 1.8 1.7 4 1.8 6.7.3 2.1-1.1 4-1.5 4.3-.9.3.6 2.8.5 5.5-.2 2.8-.7 5.6-1 6.3-.5.7.4 1.3.1 1.3-.7 0-1.1.9-3.2 2-4.5 1.3-1.6 2.1-3 2.1-3.8 0-1.4-3.1-7.8-4.4-9-1.2-1.1-1.5-2.1-.9-2.9.6-.8 1.1-3.2 1.1-5.3 0-2.6.4-3.6 1.3-3.6 1.4 0-.1-2.1-2.9-3.9-2-1.4-4.8-4.4-6.3-6.8-1.6-2.6-3.8-4.3-5.2-3.8-3.1 1-11.6-5.8-11.6-9.4 0-3.2-10-8.8-12-6.7-.6.7-1.3 1.2-1.5 1.2-.2 0-2.9-3.1-6-6.8l-5.6-6.8-2.7 2c-1.5 1.1-3.6 2.9-4.7 4.1-3 3.2-3.1 3-2.1-5.2.4-3.6.3-5.1-.4-6-1-1.5-.7-1.5 2.1-.6 3.1 1 5.3.6 7.8-1.5 4.8-4 7.2-4.2 9.6-.8 2 2.8 1.9 3.1-.3 3.6-2.9.6-3.7 1.8-1.6 2.4 1.3.4 3 .1 3.8-.5 1.8-1.5 1.8-1.5.3-.2-1.1 1-1.2-.7-.2-2.5 1-1.8 2.1-4.2 2.6-5.5.9-2.3-.5-4.4-4-5.8-2.9-1.2-6.9-4-8.8-6.1-3.3-3.8-5.3-4.5-9.3-3.3-3.9 1.1-5 1-6.1-.9-.8-1.4-3.2-2.6-5.3-2.6-4 0-6.1-1.8-6.1-5 0-2.7-.4-3.5-1.5-2.9-2 1.1-2.1-.5-.2-2.6 1.4-1.5 2.1-3 1.6-3.6-.5-.6-1-2.6-1.1-4.4 0-1.8-1-5.6-2.1-8.5l-2.1-5.2-2.4 1.3c-2.3 1.2-2.5 1.2-2.5.3 0-.6-1.5-1.1-3.3-1.1-1.8 0-4.3-.9-5.5-2-1.6-1.6-2-1.6-4.5.3z"/>
                  </svg>
                  
                  {/* Delhi */}
                  <div className="absolute top-[25%] left-[38%] group">
                    <div className="w-2 h-2 bg-[#ec4899] rounded-full shadow-[0_0_10px_#ec4899]"></div>
                    <div className="absolute top-3 -left-4 text-[8px] font-bold opacity-0 group-hover:opacity-100 transition-opacity">Delhi</div>
                  </div>
                  
                  {/* Mumbai */}
                  <div className="absolute top-[58%] left-[22%] group">
                    <div className="w-2 h-2 bg-[#ec4899] rounded-full shadow-[0_0_10px_#ec4899]"></div>
                    <div className="absolute top-3 -left-5 text-[8px] font-bold opacity-0 group-hover:opacity-100 transition-opacity">Mumbai</div>
                  </div>
                  
                  {/* Kolkata */}
                  <div className="absolute top-[48%] left-[72%] group">
                    <div className="w-2 h-2 bg-[#ec4899] rounded-full shadow-[0_0_10px_#ec4899]"></div>
                    <div className="absolute top-3 -left-5 text-[8px] font-bold opacity-0 group-hover:opacity-100 transition-opacity">Kolkata</div>
                  </div>
                </div>
              </div>
              <div className="flex-1 space-y-3">
                {[
                  { w: '85%', c: 'bg-[#6366f1]', label: 'Delhi NCR' },
                  { w: '70%', c: 'bg-[#d946ef]', label: 'Mumbai Metro' },
                  { w: '45%', c: 'bg-[#ec4899]', label: 'Kolkata East' },
                  { w: '90%', c: 'bg-[#8b5cf6]', label: 'Rest of India' }
                ].map((b, i) => (
                  <div key={i}>
                    <div className="flex justify-between text-[8px] text-crm-muted mb-0.5">
                      <span>{b.label}</span>
                      <span>{b.w}</span>
                    </div>
                    <div className="h-1.5 bg-black/10 dark:bg-white/10 rounded-full overflow-hidden">
                      <div className={`h-full ${b.c}`} style={{ width: b.w }}></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Productivity Modules Overview */}
          <ProductivityOverview />

        </div>
      </div>
    </div>
  );
};
