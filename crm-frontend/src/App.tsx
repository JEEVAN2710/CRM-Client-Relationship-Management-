import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, AuthContext } from './features/auth/context/AuthContext';
import { WorkspaceProvider } from './features/workspace/context/WorkspaceContext';
import { HrWorkQueuePage } from './features/hr/workqueue/pages/HrWorkQueuePage';
import { LoginPage } from './features/auth/pages/LoginPage';
import { RegisterPage } from './features/auth/pages/RegisterPage';
import { UsersListPage } from './features/user/pages/UsersListPage';
import { CreateUserPage } from './features/user/pages/CreateUserPage';
import { EditUserPage } from './features/user/pages/EditUserPage';
import { UserDetailPage } from './features/user/pages/UserDetailPage';
import { ProtectedRoute } from './routes/ProtectedRoute';
import { PublicRoute } from './routes/PublicRoute';
import { DashboardLayout } from './layouts/DashboardLayout';
import { DashboardPage } from './pages/DashboardPage';
import { DashboardWrapperPage } from './pages/DashboardWrapperPage';
import { Dashboard2Page } from './pages/Dashboard2Page';
import { Dashboard2WrapperPage } from './pages/Dashboard2WrapperPage';
import { CalendarPage } from './features/meeting/pages/CalendarPage';
import { WorkspacePage } from './features/workspace/pages/WorkspacePage';
import { TasksPage } from './pages/TasksPage';
import { TasksWrapperPage } from './pages/TasksWrapperPage';
import { LeadsListPage } from './features/lead/pages/LeadsListPage';
import { CreateLeadPage } from './features/lead/pages/CreateLeadPage';
import { EditLeadPage } from './features/lead/pages/EditLeadPage';
import { LeadDetailPage } from './features/lead/pages/LeadDetailPage';
import { DealsPage } from './pages/DealsPage';
import { CreateDealPage } from './features/deal/pages/CreateDealPage';
import { EditDealPage } from './features/deal/pages/EditDealPage';
import { DealDetailPage } from './features/deal/pages/DealDetailPage';
import { ReportsDashboardPage } from './features/reports/pages/ReportsDashboardPage';
import { AdminReportsPage } from './pages/AdminReportsPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { SettingsPage } from './pages/SettingsPage';
import { ContactsListPage } from './features/contact/pages/ContactsListPage';
import { CreateContactPage } from './features/contact/pages/CreateContactPage';
import { EditContactPage } from './features/contact/pages/EditContactPage';
import { ContactDetailPage } from './features/contact/pages/ContactDetailPage';
import { CustomerDetailPage } from './features/customer/pages/CustomerDetailPage';
import { HrDashboardPage } from './features/hr/employee/pages/HrDashboardPage';
import { EmployeeDirectoryPage } from './features/hr/employee/pages/EmployeeDirectoryPage';
import { EmployeeDetailPage } from './features/hr/employee/pages/EmployeeDetailPage';
import { CreateEmployeePage } from './features/hr/employee/pages/CreateEmployeePage';
import { EditEmployeePage } from './features/hr/employee/pages/EditEmployeePage';
import { HrReportsPage } from './features/hr/employee/pages/HrReportsPage';
import { ManagerLeaveApprovalPage } from './features/hr/leave/pages/ManagerLeaveApprovalPage';
import { MyAttendancePage } from './features/hr/attendance/pages/MyAttendancePage';
import { TeamAttendancePage } from './features/hr/attendance/pages/TeamAttendancePage';
import { HrAttendanceDashboard } from './features/hr/attendance/pages/HrAttendanceDashboard';
import { AllAttendancePage } from './features/hr/attendance/pages/AllAttendancePage';
import ProjectDashboardPage from './pages/ProjectDashboardPage';
import ProjectListPage from './pages/ProjectListPage';
import ProjectDetailsPage from './pages/ProjectDetailsPage';

const RootRedirect = () => {
  const auth = React.useContext(AuthContext);
  const storedUserRaw = localStorage.getItem('crm_user');
  let storedUser = null;
  if (storedUserRaw) {
    try { storedUser = JSON.parse(storedUserRaw); } catch (e) {}
  }
  const role = auth?.currentUser?.role || storedUser?.role;
  
  if (role === 'HR_MANAGER' || role === 'HR_EXECUTIVE') {
    return <Navigate to="/hr" replace />;
  }
  return <Navigate to="/dashboard" replace />;
};

export const App: React.FC = () => {
  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <AuthProvider>
        <WorkspaceProvider>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: 'var(--crm-surface)',
              color: 'var(--crm-text)',
              border: '1px solid var(--crm-border)',
              borderRadius: '0.5rem',
            },
          }}
        />
        <Routes>
          {/* Public Routes */}
          <Route element={<PublicRoute />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
          </Route>

          {/* Protected Routes */}
          <Route element={<ProtectedRoute />}>
            <Route element={<DashboardLayout />}>
              <Route path="/dashboard" element={<DashboardWrapperPage />} />
              <Route path="/dashboard2" element={<Dashboard2WrapperPage />} />
              <Route path="/tasks" element={<TasksWrapperPage />} />
              <Route path="/leads" element={<LeadsListPage />} />
              <Route path="/leads/new" element={<CreateLeadPage />} />
              <Route path="/leads/:id" element={<LeadDetailPage />} />
              <Route path="/leads/:id/edit" element={<EditLeadPage />} />
              <Route path="/contacts" element={<ContactsListPage />} />
              <Route path="/contacts/create" element={<CreateContactPage />} />
              <Route path="/contacts/:id" element={<ContactDetailPage />} />
              <Route path="/contacts/:id/edit" element={<EditContactPage />} />
              <Route path="/customers/:id" element={<CustomerDetailPage />} />
              
              {/* Deals */}
              <Route path="/deals" element={<DealsPage />} />
              <Route path="/deals/new" element={<CreateDealPage />} />
              <Route path="/deals/:id" element={<DealDetailPage />} />
              <Route path="/deals/:id/edit" element={<EditDealPage />} />

              {/* HR Workspace */}
              <Route path="/hr" element={<HrDashboardPage />} />
              <Route path="/hr/employees" element={<EmployeeDirectoryPage />} />
              <Route path="/hr/employees/new" element={<CreateEmployeePage />} />
              <Route path="/hr/employees/:id" element={<EmployeeDetailPage />} />
              <Route path="/hr/employees/:id/edit" element={<EditEmployeePage />} />
              <Route path="/hr/reports" element={<HrReportsPage />} />
              <Route path="/hr/workqueue" element={<HrWorkQueuePage />} />

              {/* Leave Management */}
              <Route path="/leave" element={<Navigate to="/attendance" replace />} />
              <Route path="/leave/approvals" element={<ManagerLeaveApprovalPage />} />

              {/* Attendance Management */}
              <Route path="/attendance" element={<MyAttendancePage />} />
              <Route path="/attendance/team" element={<TeamAttendancePage />} />
              <Route path="/attendance/hr" element={<HrAttendanceDashboard />} />
              <Route path="/attendance/all" element={<AllAttendancePage />} />

              {/* Project Management */}
              <Route path="/projects/dashboard" element={<ProjectDashboardPage />} />
              <Route path="/projects" element={<ProjectListPage />} />
              <Route path="/projects/:id" element={<ProjectDetailsPage />} />

              {/* Productivity Modules */}
              <Route path="/calendar" element={<CalendarPage />} />
              <Route path="/workspace" element={<WorkspacePage />} />
              
              <Route path="/reports" element={<AdminReportsPage />} />
              <Route path="/analytics" element={<AnalyticsPage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="/users" element={<UsersListPage />} />
              <Route path="/users/create" element={<CreateUserPage />} />
              <Route path="/users/:id" element={<UserDetailPage />} />
              <Route path="/users/:id/edit" element={<EditUserPage />} />
            </Route>
          </Route>

          {/* Fallback Route */}
          <Route path="/" element={<RootRedirect />} />
          <Route path="*" element={<RootRedirect />} />
        </Routes>
        </WorkspaceProvider>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
