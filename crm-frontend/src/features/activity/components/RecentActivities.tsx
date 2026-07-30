import React from 'react';
import { ActivityTimeline } from './ActivityTimeline';

export const RecentActivities: React.FC = () => {
  return (
    <div className="bg-crm-card p-6 rounded-2xl border border-crm-border shadow-lg w-full">
      <ActivityTimeline global={true} />
    </div>
  );
};
