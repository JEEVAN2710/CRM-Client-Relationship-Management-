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
  <div className="w-full">
    {title && <h3 className="text-base font-extrabold text-crm-text mb-4">{title}</h3>}
    <div className="w-full relative" style={{ height: `${height}px` }}>
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
        <span className="text-3xl font-bold text-crm-text">{(data || []).reduce((acc, item) => acc + (item.value || 0), 0)}</span>
        <span className="text-xs text-crm-muted">Total</span>
      </div>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie 
            data={data || []} 
            cx="50%" 
            cy="50%" 
            innerRadius={70} 
            outerRadius={100} 
            paddingAngle={5} 
            dataKey="value"
            stroke="none"
          >
            {(data || []).map((_, index) => (
              <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
            ))}
          </Pie>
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
          />
          <Legend wrapperStyle={{ paddingTop: '15px' }} iconType="circle" />
        </PieChart>
      </ResponsiveContainer>
    </div>
  </div>
);
