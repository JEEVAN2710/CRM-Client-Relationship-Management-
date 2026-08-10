import React from 'react';
import { LucideIcon } from 'lucide-react';

export interface SectionHeaderProps {
  title: string;
  icon: LucideIcon;
  iconColor?: string;
  description?: string;
  action?: React.ReactNode;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  title,
  icon: Icon,
  iconColor = 'text-blue-400',
  description,
  action
}) => (
  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
    <div>
      <h2 className="text-xl font-semibold text-crm-text flex items-center gap-2">
        <Icon className={`w-5 h-5 ${iconColor}`} />
        {title}
      </h2>
      {description && <p className="text-sm text-crm-muted mt-1">{description}</p>}
    </div>
    {action && <div>{action}</div>}
  </div>
);
