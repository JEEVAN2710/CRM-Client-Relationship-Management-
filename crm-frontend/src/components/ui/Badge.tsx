import React from 'react';

export interface BadgeProps {
  variant?: 'active' | 'inactive' | 'deleted' | 'info' | 'purple' | 'amber';
  children: React.ReactNode;
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  variant = 'info',
  children,
  className = '',
}) => {
  const variantStyles = {
    active: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    inactive: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    deleted: 'bg-red-500/10 text-red-400 border-red-500/20',
    info: 'bg-brand-500/10 text-brand-400 border-brand-500/20',
    purple: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
    amber: 'bg-amber-500/10 text-amber-300 border-amber-500/20',
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border transition-colors ${variantStyles[variant]} ${className}`}
    >
      {children}
    </span>
  );
};
