import React from 'react';
import { LucideIcon } from 'lucide-react';

export interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  iconColor?: string;
  trend?: string;
  prefix?: string;
  suffix?: string;
  subtitle?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  icon: Icon,
  iconColor = 'text-blue-400',
  trend,
  prefix = '',
  suffix = '',
  subtitle
}) => (
  <div className="bg-slate-800 rounded-xl p-6 border border-slate-700 shadow-sm flex flex-col hover:border-slate-600 transition-colors">
    <div className="flex justify-between items-start mb-4">
      <h3 className="text-sm font-medium text-slate-400">{title}</h3>
      <div className="p-2 bg-slate-700/50 rounded-lg">
        <Icon className={`w-5 h-5 ${iconColor}`} />
      </div>
    </div>
    <div className="mt-auto">
      <p className="text-2xl font-semibold text-white">
        {prefix}{typeof value === 'number' ? value.toLocaleString() : value}{suffix}
      </p>
      {trend && (
        <p className={`text-sm mt-2 font-medium ${trend.startsWith('+') ? 'text-emerald-400' : trend.startsWith('-') ? 'text-red-400' : 'text-slate-400'}`}>
          {trend} from last period
        </p>
      )}
      {subtitle && !trend && (
        <p className="text-xs text-slate-400 mt-2">{subtitle}</p>
      )}
    </div>
  </div>
);
