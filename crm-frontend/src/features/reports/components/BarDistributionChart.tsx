import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Cell, ResponsiveContainer } from 'recharts';
import { ChartData } from '../types';

export interface BarDistributionChartProps {
  data: ChartData[];
  title: string;
  barColor?: string;
  colors?: string[];
  height?: number;
}

const DEFAULT_COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

export const BarDistributionChart: React.FC<BarDistributionChartProps> = ({
  data,
  title,
  colors = DEFAULT_COLORS,
  height = 300
}) => (
  <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-sm mt-4" style={{ height: `${height}px` }}>
    <h3 className="text-sm font-medium text-slate-400 mb-4">{title}</h3>
    <ResponsiveContainer width="100%" height="85%">
      <BarChart data={data} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#334155" horizontal={false} />
        <XAxis type="number" stroke="#94a3b8" />
        <YAxis dataKey="name" type="category" stroke="#94a3b8" width={90} />
        <RechartsTooltip contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#f8fafc' }} cursor={{ fill: '#334155', opacity: 0.4 }} />
        <Bar dataKey="value" fill="#f59e0b" radius={[0, 4, 4, 0]}>
          {data.map((_, index) => (
            <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  </div>
);
