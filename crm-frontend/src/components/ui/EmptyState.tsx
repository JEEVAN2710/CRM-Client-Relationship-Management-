import React from 'react';
import { Inbox } from 'lucide-react';
import { Button } from './Button';

export interface EmptyStateProps {
  title?: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title = 'No records found',
  description = 'There are no items to display matching your criteria.',
  actionLabel,
  onAction,
  icon = <Inbox className="w-12 h-12 text-crm-muted" />,
}) => {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-center border border-dashed border-crm-border rounded-2xl bg-crm-bg/30">
      <div className="p-4 rounded-full bg-crm-surface/50 mb-4">{icon}</div>
      <h3 className="text-lg font-semibold text-crm-text">{title}</h3>
      <p className="text-sm text-crm-muted max-w-sm mt-1 mb-6">{description}</p>
      {actionLabel && onAction && (
        <Button variant="primary" size="md" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
};
