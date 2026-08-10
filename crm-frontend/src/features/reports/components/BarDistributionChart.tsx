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
  <div className="w-full">
    {title && <h3 className="text-base font-extrabold text-crm-text mb-4">{title}</h3>}
    <div className="w-full" style={{ height: `${height}px` }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data || []} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" horizontal={false} />
          <XAxis type="number" stroke="#ffffff50" tick={{ fill: '#ffffff80', fontSize: 12 }} axisLine={false} tickLine={false} />
          <YAxis dataKey="name" type="category" stroke="#ffffff50" width={90} tick={{ fill: '#ffffff80', fontSize: 12 }} axisLine={false} tickLine={false} />
          <RechartsTooltip 
            contentStyle={{ 
              backgroundColor: 'rgba(27, 29, 36, 0.85)', 
              backdropFilter: 'blur(8px)',
              borderColor: 'rgba(255, 255, 255, 0.1)', 
              color: '#f8fafc',
              borderRadius: '0.75rem',
              boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.5)'
            }} 
            itemStyle={{ color: '#fff', fontWeight: 'bold' }}
            cursor={{ fill: 'rgba(255, 255, 255, 0.05)' }} 
          />
          <Bar dataKey="value" fill="#f59e0b" radius={[0, 4, 4, 0]} maxBarSize={40}>
            {(data || []).map((_, index) => (
              <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  </div>
);
