import React from 'react';
import { motion } from 'framer-motion';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { revenueChartData, pipelineData } from '../data/mockData';

export const AnalyticsPage: React.FC = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white mb-1">Analytics</h1>
        <p className="text-crm-muted text-sm">Deep dive into your CRM data</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Avg Deal Size', val: '$42,500' },
          { label: 'Win Rate', val: '68%' },
          { label: 'Sales Cycle', val: '45 Days' },
          { label: 'Conversion Rate', val: '24%' },
        ].map(kpi => (
          <div key={kpi.label} className="crm-card p-4">
            <h3 className="text-crm-muted text-sm font-medium mb-1">{kpi.label}</h3>
            <p className="text-xl font-bold text-white">{kpi.val}</p>
          </div>
        ))}
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}
        className="crm-card p-6"
      >
        <h3 className="text-lg font-semibold text-white mb-6">Revenue Trend</h3>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={revenueChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#5B7FFF" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#5B7FFF" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#303440" vertical={false} />
              <XAxis dataKey="month" stroke="#A3A8B8" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="#A3A8B8" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `$${value/1000}k`} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#20232B', borderColor: '#303440', borderRadius: '0.5rem', color: '#fff' }}
                itemStyle={{ color: '#F5F5F5' }}
              />
              <Area type="monotone" dataKey="revenue" stroke="#5B7FFF" strokeWidth={3} fillOpacity={1} fill="url(#colorRev)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: 0.1 }}
        className="crm-card p-6"
      >
        <h3 className="text-lg font-semibold text-white mb-6">Pipeline Health</h3>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={pipelineData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#303440" vertical={false} />
              <XAxis dataKey="stage" stroke="#A3A8B8" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="#A3A8B8" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `$${value/1000}k`} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#20232B', borderColor: '#303440', borderRadius: '0.5rem' }}
                cursor={{ fill: 'rgba(255,255,255,0.05)' }}
              />
              <Bar dataKey="value" fill="#5B7FFF" radius={[4, 4, 0, 0]} barSize={40} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </motion.div>
    </div>
  );
};
