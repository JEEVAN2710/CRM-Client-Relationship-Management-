import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useAuth } from '@/features/auth/context/AuthContext';

export type WorkspaceType = 'CRM' | 'HR' | 'PM';

interface WorkspaceContextProps {
  activeWorkspace: WorkspaceType;
  setActiveWorkspace: (workspace: WorkspaceType) => void;
}

const WorkspaceContext = createContext<WorkspaceContextProps | undefined>(undefined);

export const WorkspaceProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { currentUser } = useAuth();
  
  // Initialize synchronously to prevent component flash
  const initialWorkspace = (currentUser?.role === 'HR_MANAGER' || currentUser?.role === 'HR_EXECUTIVE') ? 'HR' : 'CRM';
  const [activeWorkspace, setActiveWorkspace] = useState<WorkspaceType>(initialWorkspace as WorkspaceType);

  useEffect(() => {
    if (currentUser) {
      if (currentUser.role === 'HR_MANAGER' || currentUser.role === 'HR_EXECUTIVE') {
        setActiveWorkspace('HR');
      } else {
        setActiveWorkspace('CRM');
      }
    }
  }, [currentUser]);

  return (
    <WorkspaceContext.Provider value={{ activeWorkspace, setActiveWorkspace }}>
      {children}
    </WorkspaceContext.Provider>
  );
};

export const useWorkspace = () => {
  const context = useContext(WorkspaceContext);
  if (!context) {
    throw new Error('useWorkspace must be used within a WorkspaceProvider');
  }
  return context;
};
