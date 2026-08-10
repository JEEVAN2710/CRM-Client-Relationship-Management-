import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useWorkspace } from '../features/workspace/context/WorkspaceContext';
import { ReportsDashboardPage } from '../features/reports/pages/ReportsDashboardPage';
import { HrReportsPage } from '../features/hr/employee/pages/HrReportsPage';

export const AdminReportsPage: React.FC = () => {
  const { activeWorkspace } = useWorkspace();

  return (
    <div className="min-h-full">
      <AnimatePresence mode="wait">
        {activeWorkspace === 'HR' ? (
          <motion.div
            key="hr-reports-view"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
          >
            <HrReportsPage embedded={true} />
          </motion.div>
        ) : (
          <motion.div
            key="crm-reports-view"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
          >
            <ReportsDashboardPage />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
