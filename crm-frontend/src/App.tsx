import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './features/auth/context/AuthContext';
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
import { TasksPage } from './pages/TasksPage';
import { LeadsListPage } from './features/lead/pages/LeadsListPage';
import { CreateLeadPage } from './features/lead/pages/CreateLeadPage';
import { EditLeadPage } from './features/lead/pages/EditLeadPage';
import { LeadDetailPage } from './features/lead/pages/LeadDetailPage';
import { DealsPage } from './pages/DealsPage';
import { CreateDealPage } from './features/deal/pages/CreateDealPage';
import { EditDealPage } from './features/deal/pages/EditDealPage';
import { DealDetailPage } from './features/deal/pages/DealDetailPage';
import { ReportsDashboardPage } from './features/reports/pages/ReportsDashboardPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { SettingsPage } from './pages/SettingsPage';
import { ContactsListPage } from './features/contact/pages/ContactsListPage';
import { CreateContactPage } from './features/contact/pages/CreateContactPage';
import { EditContactPage } from './features/contact/pages/EditContactPage';
import { ContactDetailPage } from './features/contact/pages/ContactDetailPage';
import { CustomerDetailPage } from './features/customer/pages/CustomerDetailPage';

export const App: React.FC = () => {
  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <AuthProvider>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#0f172a',
              color: '#f8fafc',
              border: '1px solid rgba(255, 255, 255, 0.1)',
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
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/tasks" element={<TasksPage />} />
              <Route path="/leads" element={<LeadsListPage />} />
              <Route path="/leads/new" element={<CreateLeadPage />} />
              <Route path="/leads/:id" element={<LeadDetailPage />} />
              <Route path="/leads/:id/edit" element={<EditLeadPage />} />
              <Route path="/contacts" element={<ContactsListPage />} />
              <Route path="/contacts/create" element={<CreateContactPage />} />
              <Route path="/contacts/:id" element={<ContactDetailPage />} />
              <Route path="/contacts/:id/edit" element={<EditContactPage />} />
              <Route path="/customers/:id" element={<CustomerDetailPage />} />
              
              {/* Deal Routes */}
              <Route path="/deals" element={<DealsPage />} />
              <Route path="/deals/new" element={<CreateDealPage />} />
              <Route path="/deals/:id" element={<DealDetailPage />} />
              <Route path="/deals/:id/edit" element={<EditDealPage />} />
              
              <Route path="/reports" element={<ReportsDashboardPage />} />
              <Route path="/analytics" element={<AnalyticsPage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="/users" element={<UsersListPage />} />
              <Route path="/users/create" element={<CreateUserPage />} />
              <Route path="/users/:id" element={<UserDetailPage />} />
              <Route path="/users/:id/edit" element={<EditUserPage />} />
            </Route>
          </Route>

          {/* Fallback Route */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
