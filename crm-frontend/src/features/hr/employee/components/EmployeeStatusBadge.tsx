import React from 'react';
import { EmploymentStatus } from '../types/employee.types';

export interface EmployeeStatusBadgeProps {
  status: EmploymentStatus;
}

export const EmployeeStatusBadge: React.FC<EmployeeStatusBadgeProps> = ({ status }) => {
  let colorClasses = 'bg-gray-500/15 text-gray-400';
  let label = status.replace('_', ' ');

  switch (status) {
    case 'ACTIVE':
      colorClasses = 'bg-emerald-500/15 text-emerald-400';
      break;
    case 'PROBATION':
      colorClasses = 'bg-amber-500/15 text-amber-400';
      break;
    case 'NOTICE_PERIOD':
      colorClasses = 'bg-orange-500/15 text-orange-400';
      break;
    case 'TERMINATED':
      colorClasses = 'bg-red-500/15 text-red-400';
      break;
    case 'RESIGNED':
      colorClasses = 'bg-gray-500/15 text-gray-400';
      break;
  }

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${colorClasses}`}>
      {label}
    </span>
  );
};
