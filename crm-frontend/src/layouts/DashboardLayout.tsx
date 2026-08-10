import React, { useState, useContext } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { WorkQueuePanel } from './WorkQueuePanel';
import { AuthContext } from '../features/auth/context/AuthContext';

import { useWorkspace } from '../features/workspace/context/WorkspaceContext';

export const DashboardLayout: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [pageTitle, setPageTitle] = useState('');
  const location = useLocation();

  const auth = useContext(AuthContext);
  const role = auth?.currentUser?.role || 'ADMIN';
  const { activeWorkspace } = useWorkspace();
  const isDashboardPage = location.pathname === '/' || location.pathname === '/dashboard';
  const isDealsPage = location.pathname === '/deals';

  // Hide Work Queue Panel on Dashboard page, when user is ADMIN, or in HR workspace
  const showWorkQueue = !isDashboardPage && role !== 'ADMIN' && activeWorkspace === 'CRM';

  return (
    <div className="flex h-screen w-full bg-crm-bg text-crm-text overflow-hidden">
      <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />
      {showWorkQueue && <WorkQueuePanel />}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        <main className={`flex-1 bg-crm-bg ${isDealsPage ? 'overflow-hidden flex flex-col' : 'overflow-y-auto'} relative`}>
          <Topbar title={pageTitle} />
          <div className={`p-4 lg:p-6 ${isDealsPage ? 'flex-1 overflow-hidden flex flex-col' : ''}`}>
            <Outlet context={{ setPageTitle }} />
          </div>
        </main>
      </div>
    </div>
  );
};
