import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useWorkspace } from '../features/workspace/context/WorkspaceContext';
import { TasksPage } from './TasksPage';
import { HrWorkQueuePage } from '../features/hr/workqueue/pages/HrWorkQueuePage';

export const TasksWrapperPage: React.FC = () => {
  const { activeWorkspace } = useWorkspace();

  return (
    <AnimatePresence mode="wait">
      {activeWorkspace === 'HR' ? (
        <motion.div
          key="hr-tasks"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2 }}
        >
          <HrWorkQueuePage />
        </motion.div>
      ) : (
        <motion.div
          key="crm-tasks"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2 }}
        >
          <TasksPage />
        </motion.div>
      )}
    </AnimatePresence>
  );
};
