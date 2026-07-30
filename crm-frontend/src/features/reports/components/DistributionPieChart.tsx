import React from 'react';
import { PieChart, Pie, Cell, Tooltip as RechartsTooltip, Legend, ResponsiveContainer } from 'recharts';
import { ChartData } from '../types';

export interface DistributionPieChartProps {
  data: ChartData[];
  title: string;
  colors?: string[];
  height?: number;
}

const DEFAULT_COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

export const DistributionPieChart: React.FC<DistributionPieChartProps> = ({
  data,
  title,
  colors = DEFAULT_COLORS,
  height = 300
}) => (
  <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-sm mt-4" style={{ height: `${height}px` }}>
    <h3 className="text-sm font-medium text-slate-400 mb-4">{title}</h3>
    <ResponsiveContainer width="100%" height="85%">
      <PieChart>
        <Pie data={data} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={5} dataKey="value">
          {data.map((_, index) => (
            <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
          ))}
        </Pie>
        <RechartsTooltip contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#f8fafc' }} />
        <Legend wrapperStyle={{ paddingTop: '10px' }} />
      </PieChart>
    </ResponsiveContainer>
  </div>
);
