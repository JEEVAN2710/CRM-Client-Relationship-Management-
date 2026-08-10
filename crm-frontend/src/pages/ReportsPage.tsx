import React from 'react';
import { motion } from 'framer-motion';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer,
  PieChart, Pie, Cell, BarChart, Bar, Legend
} from 'recharts';
import { Download, Calendar, Filter } from 'lucide-react';

// --- Dummy Data ---
const revenueData = [
  { month: 'Jan', revenue: 45000, target: 40000 },
  { month: 'Feb', revenue: 52000, target: 42000 },
  { month: 'Mar', revenue: 48000, target: 45000 },
  { month: 'Apr', revenue: 61000, target: 48000 },
  { month: 'May', revenue: 59000, target: 50000 },
  { month: 'Jun', revenue: 75000, target: 55000 },
  { month: 'Jul', revenue: 82000, target: 60000 },
  { month: 'Aug', revenue: 91000, target: 65000 },
  { month: 'Sep', revenue: 88000, target: 70000 },
  { month: 'Oct', revenue: 105000, target: 75000 },
  { month: 'Nov', revenue: 112000, target: 80000 },
  { month: 'Dec', revenue: 125000, target: 85000 },
];

const sourceData = [
  { name: 'Organic Search', value: 45, color: '#8B5CF6' }, // Purple
  { name: 'Referrals', value: 25, color: '#3B82F6' },      // Blue
  { name: 'Paid Social', value: 20, color: '#10B981' },    // Green
  { name: 'Direct', value: 10, color: '#F59E0B' },         // Amber
];

const roiData = [
  { campaign: 'Q1 Launch', spend: 12000, revenue: 45000 },
  { campaign: 'Summer Promo', spend: 8500, revenue: 38000 },
  { campaign: 'Webinar', spend: 2000, revenue: 18000 },
  { campaign: 'B2B Outbound', spend: 15000, revenue: 72000 },
];

// --- Custom Glassmorphic Tooltips ---
const CustomTooltip = ({ active, payload, label, formatterPrefix = '' }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-crm-surface/80 backdrop-blur-md border border-crm-border p-4 rounded-xl shadow-xl">
        <p className="text-crm-text font-medium mb-2">{label}</p>
        {payload.map((entry: any, index: number) => (
          <div key={index} className="flex items-center gap-2 text-sm mb-1">
            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: entry.color }} />
            <span className="text-crm-muted">{entry.name}:</span>
            <span className="text-crm-text font-semibold">
              {formatterPrefix}{entry.value.toLocaleString()}
            </span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

export const ReportsPage: React.FC = () => {
  // Stagger animation container
  const container: any = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const item: any = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" } }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header section with actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-crm-text mb-1">Advanced Analytics</h1>
          <p className="text-crm-muted text-sm">Comprehensive visual reporting for your CRM data</p>
        </div>
        
        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 px-4 py-2 bg-crm-surface border border-crm-border rounded-lg text-sm font-medium text-crm-muted hover:text-crm-text transition-colors">
            <Calendar className="w-4 h-4" />
            Last 12 Months
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-crm-surface border border-crm-border rounded-lg text-sm font-medium text-crm-muted hover:text-crm-text transition-colors">
            <Filter className="w-4 h-4" />
            Filters
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-crm-primary text-white rounded-lg text-sm font-medium hover:bg-crm-primary/90 transition-colors shadow-lg shadow-crm-primary/20">
            <Download className="w-4 h-4" />
            Export PDF
          </button>
        </div>
      </div>

      <motion.div 
        variants={container}
        initial="hidden"
        animate="show"
        className="space-y-6"
      >
        {/* HERO CHART: Revenue Over Time */}
        <motion.div variants={item} className="crm-card p-6 border border-crm-border/50 bg-gradient-to-b from-crm-surface to-crm-background">
          <div className="mb-6">
            <h3 className="text-lg font-bold text-crm-text">Revenue Growth</h3>
            <p className="text-sm text-crm-muted">Actual Revenue vs. Target Revenue</p>
          </div>
          
          <div className="h-[400px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorTarget" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                <XAxis dataKey="month" stroke="#ffffff50" tick={{ fill: '#ffffff80', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis stroke="#ffffff50" tick={{ fill: '#ffffff80', fontSize: 12 }} axisLine={false} tickLine={false} tickFormatter={(value) => `$${value/1000}k`} />
                <RechartsTooltip content={<CustomTooltip formatterPrefix="$" />} cursor={{ stroke: '#ffffff20', strokeWidth: 1, strokeDasharray: '3 3' }} />
                <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px' }} />
                <Area type="monotone" dataKey="target" name="Target" stroke="#3B82F6" strokeWidth={2} fillOpacity={1} fill="url(#colorTarget)" />
                <Area type="monotone" dataKey="revenue" name="Actual Revenue" stroke="#8B5CF6" strokeWidth={3} fillOpacity={1} fill="url(#colorRevenue)" activeDot={{ r: 6, fill: '#8B5CF6', stroke: '#fff', strokeWidth: 2 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* SPLIT ROW: Lead Sources & Campaign ROI */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* DONUT CHART: Lead Sources */}
          <motion.div variants={item} className="crm-card p-6 border border-crm-border/50">
            <div className="mb-2">
              <h3 className="text-lg font-bold text-crm-text">Lead Sources</h3>
              <p className="text-sm text-crm-muted">Distribution of incoming qualified leads</p>
            </div>
            
            <div className="h-[300px] w-full relative">
              {/* Center text for donut */}
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-3xl font-bold text-crm-text">100%</span>
                <span className="text-xs text-crm-muted">Total Leads</span>
              </div>
              
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={sourceData}
                    cx="50%"
                    cy="50%"
                    innerRadius={80}
                    outerRadius={110}
                    paddingAngle={5}
                    dataKey="value"
                    stroke="none"
                  >
                    {sourceData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <RechartsTooltip content={<CustomTooltip formatterPrefix="" />} />
                  <Legend iconType="circle" layout="vertical" verticalAlign="middle" align="right" wrapperStyle={{ paddingLeft: '20px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* BAR CHART: Campaign ROI */}
          <motion.div variants={item} className="crm-card p-6 border border-crm-border/50">
            <div className="mb-6">
              <h3 className="text-lg font-bold text-crm-text">Campaign ROI</h3>
              <p className="text-sm text-crm-muted">Marketing spend vs. generated revenue</p>
            </div>
            
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={roiData} margin={{ top: 0, right: 0, left: 0, bottom: 0 }} barGap={8}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                  <XAxis dataKey="campaign" stroke="#ffffff50" tick={{ fill: '#ffffff80', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis stroke="#ffffff50" tick={{ fill: '#ffffff80', fontSize: 12 }} axisLine={false} tickLine={false} tickFormatter={(value) => `$${value/1000}k`} />
                  <RechartsTooltip content={<CustomTooltip formatterPrefix="$" />} cursor={{ fill: '#ffffff05' }} />
                  <Legend iconType="circle" wrapperStyle={{ paddingTop: '10px' }} />
                  <Bar dataKey="spend" name="Spend" fill="#3B82F6" radius={[4, 4, 0, 0]} maxBarSize={40} />
                  <Bar dataKey="revenue" name="Revenue" fill="#10B981" radius={[4, 4, 0, 0]} maxBarSize={40} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
          
        </div>
      </motion.div>
    </div>
  );
};
