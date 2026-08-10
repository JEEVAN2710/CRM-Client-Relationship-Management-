import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useWorkspace } from '../features/workspace/context/WorkspaceContext';
import { useAuth } from '../features/auth/context/AuthContext';
import { DashboardPage } from './DashboardPage';
import { HrDashboardPage } from '../features/hr/employee/pages/HrDashboardPage';
import { ProjectDashboardPage } from './ProjectDashboardPage';
import { TeamLeadDashboardPage } from './TeamLeadDashboardPage';
import { EmployeeDashboardPage } from './EmployeeDashboardPage';

export const DashboardWrapperPage: React.FC = () => {
  const { activeWorkspace } = useWorkspace();
  const { currentUser } = useAuth();
  
  const role = currentUser?.role;

  const renderCrmDashboard = () => {
    switch (role) {
      case 'PROJECT_MANAGER':
        return <ProjectDashboardPage />;
      case 'TEAM_LEAD':
        return <TeamLeadDashboardPage />;
      case 'EMPLOYEE':
        return <EmployeeDashboardPage />;
      default:
        return <DashboardPage />;
    }
  };

  return (
    <AnimatePresence mode="wait">
      {activeWorkspace === 'HR' ? (
        <motion.div
          key="hr-dashboard"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2 }}
        >
          <HrDashboardPage />
        </motion.div>
      ) : (
        <motion.div
          key="crm-dashboard"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2 }}
        >
          {renderCrmDashboard()}
        </motion.div>
      )}
    </AnimatePresence>
  );
};
