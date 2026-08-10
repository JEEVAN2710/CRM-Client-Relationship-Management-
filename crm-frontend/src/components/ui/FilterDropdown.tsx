import React from 'react';
import { Filter } from 'lucide-react';

export interface FilterOption {
  label: string;
  value: string;
}

export interface FilterDropdownProps {
  label: string;
  options: FilterOption[];
  value: string;
  onChange: (value: string) => void;
  className?: string;
}

export const FilterDropdown: React.FC<FilterDropdownProps> = ({
  label,
  options,
  value,
  onChange,
  className = '',
}) => {
  return (
    <div className={`relative flex items-center ${className}`}>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full appearance-none pl-9 pr-8 py-2 rounded-lg bg-crm-bg/80 border border-crm-border text-crm-text text-sm font-medium focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 transition-colors cursor-pointer"
      >
        <option value="">{`All ${label}s`}</option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value} className="bg-crm-bg text-crm-text">
            {opt.label}
          </option>
        ))}
      </select>
      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-crm-muted">
        <Filter className="w-4 h-4" />
      </div>
      <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-crm-muted text-xs">
        ▼
      </div>
    </div>
  );
};
