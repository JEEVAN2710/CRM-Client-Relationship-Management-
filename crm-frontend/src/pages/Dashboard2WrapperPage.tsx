import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useWorkspace } from '../features/workspace/context/WorkspaceContext';
import { Dashboard2Page } from './Dashboard2Page';
import { HrWorkQueuePage } from '../features/hr/workqueue/pages/HrWorkQueuePage';

export const Dashboard2WrapperPage: React.FC = () => {
  const { activeWorkspace } = useWorkspace();

  return (
    <AnimatePresence mode="wait">
      {activeWorkspace === 'HR' ? (
        <motion.div
          key="hr-cmd"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2 }}
        >
          <Dashboard2Page />
        </motion.div>
      ) : (
        <motion.div
          key="crm-cmd"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2 }}
        >
          <Dashboard2Page />
        </motion.div>
      )}
    </AnimatePresence>
  );
};
