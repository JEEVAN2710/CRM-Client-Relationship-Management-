import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, UserPlus } from 'lucide-react';
import { UserForm } from '../components/UserForm';
import { useUserMutations } from '../hooks/useUsers';
import { CreateUserFormValues } from '../validation/userSchemas';

export const CreateUserPage: React.FC = () => {
  const navigate = useNavigate();
  const { createUser, isSubmitting } = useUserMutations();

  const handleSubmit = async (values: CreateUserFormValues) => {
    const created = await createUser(values);
    if (created) {
      navigate('/users');
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-in fade-in duration-300">
      {/* Top Header */}
      <div className="flex items-center space-x-4">
        <button
          onClick={() => navigate('/users')}
          className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
          title="Back to Users List"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <div className="flex items-center space-x-2 text-brand-400 text-xs font-semibold uppercase tracking-wider">
            <UserPlus className="w-3.5 h-3.5" />
            <span>User Management</span>
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Create New User Account</h1>
        </div>
      </div>

      {/* Main Glassmorphic Form Card */}
      <div className="glass-card rounded-2xl p-6 sm:p-8 border border-slate-800 shadow-xl space-y-6">
        <div className="border-b border-slate-800/80 pb-4">
          <h2 className="text-base font-semibold text-slate-100">Account Details</h2>
          <p className="text-xs text-slate-400">
            Fill in the required information to provision a new CRM user account and set initial access privileges.
          </p>
        </div>

        <UserForm
          mode="create"
          onSubmit={handleSubmit}
          onCancel={() => navigate('/users')}
          isLoading={isSubmitting}
        />
      </div>
    </div>
  );
};
