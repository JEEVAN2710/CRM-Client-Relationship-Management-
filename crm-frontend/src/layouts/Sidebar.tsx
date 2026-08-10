import React, { useContext, useState, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  LayoutDashboard, 
  Target, 
  Users2, 
  Handshake, 
  CheckSquare, 
  Settings2,
  Menu,
  Shield,
  LogOut,
  BarChart2,
  LayoutGrid,
  Calendar as CalendarIcon,
  Compass,
  Building2,
  UserCog,
  CalendarDays,
  TrendingUp,
  Package,
  Users2 as Users2Plus,
  Clock,
  Briefcase
} from 'lucide-react';
import { AuthContext } from '../features/auth/context/AuthContext';
import { useWorkspace } from '../features/workspace/context/WorkspaceContext';
import clsx from 'clsx';

interface SidebarProps {
  collapsed: boolean;
  setCollapsed: (val: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ collapsed, setCollapsed }) => {
  const auth = useContext(AuthContext);
  const user = auth?.currentUser;
  const logout = auth?.logout;
  const location = useLocation();

  const [taskCount, setTaskCount] = useState<number>(0);
  const [leadCount, setLeadCount] = useState<number>(0);

  useEffect(() => {
    setTaskCount(0);
    setLeadCount(0);
  }, []);

  const role = user?.role || '';
  const isAdmin = role === 'ADMIN';
  const isCrmManager = role === 'CRM_MANAGER';
  const isSalesManager = role === 'SALES_MANAGER';
  const isSalesStaff = role === 'SALES_EXECUTIVE' || role === 'SALES';
  const isSupport = role === 'SUPPORT';
  const isHrManager = role === 'HR_MANAGER';
  const isHrExecutive = role === 'HR_EXECUTIVE';
  const isProjectManager = role === 'PROJECT_MANAGER';

  const isSalesTeam = isCrmManager || isSalesManager || isSalesStaff;
  const isHrTeam = isHrManager || isHrExecutive;
  const isManager = isCrmManager || isSalesManager || isHrManager || isProjectManager;

  const navGroupsRaw = [
    {
      label: 'Analytics & Overview',
      items: [
        { id: 'dashboard',  label: 'My Dashboard',   icon: LayoutDashboard, path: '/dashboard'  },
        ...( (isAdmin || isCrmManager || isHrManager) 
          ? [{ id: 'dashboard2', label: 'Command Center', icon: LayoutGrid, path: '/dashboard2' }]
          : []),
        ...( (isAdmin || isManager) 
          ? [{ id: 'reports', label: 'Reports', icon: BarChart2, path: '/reports' }] 
          : [] ),
      ]
    },
    {
      label: 'Personal Workspace',
      items: [
        { id: 'workspace',  label: 'My Workspace',  icon: Compass,         path: '/workspace' },
        { id: 'tasks',      label: 'My Tasks',         icon: CheckSquare,     path: '/tasks', badge: taskCount },
        { id: 'calendar',   label: 'Calendar',      icon: CalendarIcon,    path: '/calendar' },
        { id: 'attendance-my', label: 'Time & Leave', icon: CalendarDays, path: '/attendance' },
      ]
    },
    {
      label: 'Sales & CRM',
      items: [
        ...( (isAdmin || isSalesTeam) 
          ? [{ id: 'leads', label: 'Leads Pipeline', icon: Target, path: '/leads', badge: leadCount }] 
          : [] ),
        ...( (isAdmin || isSalesTeam || isSupport) 
          ? [{ id: 'deals', label: 'Deals & Revenue', icon: Handshake, path: '/deals' }] 
          : [] ),
        ...( (isAdmin || isSalesTeam || isSupport) 
          ? [{ id: 'contacts', label: 'Client Directory', icon: Users2, path: '/contacts' }] 
          : [] ),
      ]
    },
    {
      label: 'Human Resources',
      items: [
        ...( (isAdmin || isHrTeam || isCrmManager) 
          ? [{ id: 'employees', label: 'Employee Directory', icon: UserCog, path: '/hr/employees' }]
          : [] ),
        ...( (isAdmin || isHrTeam || isCrmManager || isSalesManager)
          ? [{ id: 'leave-approvals', label: 'Leave Approvals', icon: CheckSquare, path: '/leave/approvals' }]
          : [] ),
        ...( (isAdmin || isHrTeam) 
          ? [{ id: 'attendance-all', label: 'All Attendance', icon: Clock, path: '/attendance/all' }] 
          : [] )
      ]
    },
    {
      label: 'Project Management',
      items: [
        ...( (isAdmin || isManager)
          ? [
              { id: 'projects', label: 'Projects', icon: Briefcase, path: '/projects' }
            ]
          : []
        )
      ]
    },
    {
      label: 'System Admin',
      items: [
        ...( isAdmin 
          ? [{ id: 'settings', label: 'Settings', icon: Settings2, path: '/settings' }] 
          : [] ),
      ]
    }
  ];

  const navGroups = navGroupsRaw.filter(group => group.items.length > 0);

  return (
    <motion.aside 
      initial={false}
      animate={{ width: collapsed ? 64 : 240 }}
      className="h-full flex flex-col bg-crm-surface border-r border-crm-border relative z-20 flex-shrink-0"
    >
      {/* Top Header with Logo & Hamburger Option - Centered when Collapsed */}
      <div 
        className={clsx(
          "h-16 flex items-center border-b border-crm-border flex-shrink-0",
          collapsed ? "justify-center px-0" : "justify-between px-4"
        )}
      >
        <div 
          onClick={() => collapsed && setCollapsed(false)}
          className={clsx(
            "flex items-center gap-2 overflow-hidden select-none",
            collapsed ? "justify-center w-full cursor-pointer hover:opacity-80 transition-opacity" : ""
          )}
          title={collapsed ? "Click logo to open sidebar" : undefined}
        >
          <Shield className="w-8 h-8 text-crm-primary flex-shrink-0 cursor-pointer" />
          <AnimatePresence>
            {!collapsed && (
              <motion.span 
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: 'auto' }}
                exit={{ opacity: 0, width: 0 }}
                className="font-bold text-lg whitespace-nowrap text-crm-text"
              >
                CRM Pro
              </motion.span>
            )}
          </AnimatePresence>
        </div>

        {/* Hamburger menu button near logo - visible only when expanded */}
        {!collapsed && (
          <button
            onClick={() => setCollapsed(true)}
            className="p-1.5 rounded-lg text-crm-muted hover:text-crm-text hover:bg-crm-card transition-colors cursor-pointer"
            title="Collapse sidebar"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Navigation items */}
      <div className="flex-1 overflow-y-auto py-4 custom-scrollbar">
        {navGroups.map((group, idx) => (
          <div key={idx} className="mb-6 px-3">
            {!collapsed && (
              <div className="px-3 mb-2 text-xs font-semibold text-crm-muted uppercase tracking-wider">
                {group.label}
              </div>
            )}
            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                const showBadge = item.badge !== undefined && (typeof item.badge === 'string' || item.badge > 0);
                const isDisabled = (item as any).disabled;

                const content = (
                  <motion.div 
                    whileHover={isDisabled ? {} : { x: 2 }}
                    whileTap={isDisabled ? {} : { scale: 0.98 }}
                    className={clsx(
                      "crm-sidebar-item relative",
                      isActive && "active",
                      collapsed && "justify-center px-0",
                      isDisabled && "opacity-50 cursor-not-allowed"
                    )}
                    title={collapsed ? item.label : undefined}
                  >
                    <Icon className="w-5 h-5 flex-shrink-0" />
                    {!collapsed && (
                      <span className="flex-1 truncate">{item.label}</span>
                    )}
                    {!collapsed && showBadge && (
                      <span className="bg-crm-primary text-white text-[10px] font-bold px-1.5 py-0.5 rounded min-w-[1.25rem] text-center">
                        {item.badge}
                      </span>
                    )}
                  </motion.div>
                );

                if (isDisabled) {
                  return <div key={item.id}>{content}</div>;
                }

                return (
                  <NavLink key={item.id} to={item.path}>
                    {content}
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Bottom Profile Footer - Centered when Collapsed */}
      <div className="p-3 border-t border-crm-border flex-shrink-0 flex flex-col gap-2">
        <div 
          className={clsx(
            "flex items-center p-2 rounded-lg bg-crm-card border border-crm-border cursor-pointer hover:border-crm-primary transition-colors",
            collapsed ? "justify-center gap-0" : "gap-3"
          )}
          title={collapsed ? `${user?.firstName || 'User'} (${user?.email || ''})` : undefined}
        >
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-crm-primary to-crm-accent flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
            {user?.firstName?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          {!collapsed && (
            <div className="flex-1 min-w-0 flex items-center justify-between">
              <div className="truncate">
                <div className="text-sm font-medium text-crm-text truncate">{user?.firstName || 'User'}</div>
                <div className="text-xs text-crm-muted truncate">{user?.email || 'user@example.com'}</div>
              </div>
              <button onClick={logout} className="text-crm-muted hover:text-crm-danger p-1 rounded cursor-pointer" title="Logout">
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </motion.aside>
  );
};
