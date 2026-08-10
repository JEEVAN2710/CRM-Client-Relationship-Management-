import React from 'react';
import { LucideIcon } from 'lucide-react';
import clsx from 'clsx';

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
}) => {
  // Extract hex color if passed as a specific text color to generate a matching glow, 
  // or fallback to a standard glow.
  const glowClass = iconColor.includes('emerald') ? 'bg-emerald-500/10' :
                    iconColor.includes('blue') ? 'bg-blue-500/10' :
                    iconColor.includes('indigo') ? 'bg-indigo-500/10' :
                    iconColor.includes('amber') ? 'bg-amber-500/10' :
                    iconColor.includes('red') ? 'bg-red-500/10' :
                    iconColor.includes('purple') ? 'bg-purple-500/10' : 'bg-crm-primary/10';

  return (
    <div className="group relative overflow-hidden rounded-2xl border border-crm-border bg-crm-surface/80 backdrop-blur-md p-5 shadow-xl transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl hover:border-crm-primary/30 flex flex-col justify-between">
      {/* Background ambient glow */}
      <div className={clsx("absolute -top-10 -right-10 w-32 h-32 rounded-full blur-3xl opacity-50 group-hover:opacity-100 transition-opacity duration-500", glowClass)} />
      
      <div className="relative z-10 flex justify-between items-start mb-4">
        <h3 className="text-[11px] font-extrabold text-crm-muted uppercase tracking-widest">{title}</h3>
        <div className={clsx("p-2 rounded-xl border border-crm-border transition-transform group-hover:scale-110", glowClass)}>
          <Icon className={clsx("w-4 h-4", iconColor)} />
        </div>
      </div>
      
      <div className="relative z-10 mt-auto">
        <p className="text-3xl font-black text-crm-text tracking-tight drop-shadow-md">
          {prefix}{typeof value === 'number' ? value.toLocaleString() : value}{suffix}
        </p>
        
        {trend && (
          <div className="flex items-center gap-1.5 mt-2">
            <span className={clsx(
              "text-[10px] font-bold px-1.5 py-0.5 rounded",
              trend.startsWith('+') ? 'bg-emerald-500/15 text-emerald-400' : 
              trend.startsWith('-') ? 'bg-red-500/15 text-red-400' : 
              'bg-slate-500/15 text-crm-muted'
            )}>
              {trend}
            </span>
            <span className="text-[10px] text-crm-muted font-medium">from last period</span>
          </div>
        )}
        
        {subtitle && !trend && (
          <p className="text-[10px] text-crm-muted mt-2 font-medium">{subtitle}</p>
        )}
      </div>
    </div>
  );
};
