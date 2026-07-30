import React from 'react';
import { useAuth } from '../features/auth/hooks/useAuth';
import { Button } from '../components/ui/Button';
import { LogOut, User as UserIcon, Shield, Mail } from 'lucide-react';

export const DashboardPlaceholderPage: React.FC = () => {
  const { currentUser, logout } = useAuth();

  return (
    <div className="min-h-screen bg-slate-950 p-6 md:p-12 text-slate-100">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-800">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-white">
              CRM Dashboard
            </h1>
            <p className="text-sm text-slate-400">
              Authenticated Session Placeholder
            </p>
          </div>
          <Button variant="danger" onClick={logout} className="self-start md:self-auto">
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>

        <div className="glass-card rounded-xl p-6 space-y-4">
          <h2 className="text-lg font-semibold text-white flex items-center">
            <UserIcon className="w-5 h-5 mr-2 text-brand-400" />
            Logged-In Profile Details
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div className="p-4 rounded-lg bg-slate-900/60 border border-slate-800 space-y-1">
              <span className="text-xs font-semibold text-slate-500 uppercase">Full Name</span>
              <p className="text-sm font-medium text-slate-200">
                {currentUser?.firstName} {currentUser?.lastName}
              </p>
            </div>
            <div className="p-4 rounded-lg bg-slate-900/60 border border-slate-800 space-y-1">
              <span className="text-xs font-semibold text-slate-500 uppercase flex items-center">
                <Mail className="w-3.5 h-3.5 mr-1" />
                Email
              </span>
              <p className="text-sm font-medium text-slate-200">{currentUser?.email}</p>
            </div>
            <div className="p-4 rounded-lg bg-slate-900/60 border border-slate-800 space-y-1">
              <span className="text-xs font-semibold text-slate-500 uppercase flex items-center">
                <Shield className="w-3.5 h-3.5 mr-1 text-emerald-400" />
                Role
              </span>
              <p className="text-sm font-semibold text-brand-400">{currentUser?.role}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
