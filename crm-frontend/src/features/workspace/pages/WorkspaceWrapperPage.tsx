import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useWorkspace } from '../context/WorkspaceContext';
import { WorkspacePage } from './WorkspacePage';
import { HrWorkQueuePage } from '../../hr/workqueue/pages/HrWorkQueuePage';

export const WorkspaceWrapperPage: React.FC = () => {
  const { activeWorkspace } = useWorkspace();

  return (
    <AnimatePresence mode="wait">
      {activeWorkspace === 'HR' ? (
        <motion.div
          key="hr-workspace"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2 }}
        >
          <HrWorkQueuePage />
        </motion.div>
      ) : (
        <motion.div
          key="crm-workspace"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2 }}
        >
          <WorkspacePage />
        </motion.div>
      )}
    </AnimatePresence>
  );
};
