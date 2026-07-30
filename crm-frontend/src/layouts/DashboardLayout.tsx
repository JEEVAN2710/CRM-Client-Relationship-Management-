import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { WorkQueuePanel } from './WorkQueuePanel';

export const DashboardLayout: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [pageTitle, setPageTitle] = useState('');

  return (
    <div className="flex h-screen w-full bg-crm-bg text-crm-text overflow-hidden">
      <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />
      <WorkQueuePanel />
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        <Topbar title={pageTitle} />
        <main className="flex-1 overflow-y-auto p-6 bg-crm-bg">
          <Outlet context={{ setPageTitle }} />
        </main>
      </div>
    </div>
  );
};
