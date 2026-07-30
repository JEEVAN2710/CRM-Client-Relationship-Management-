import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Edit3 } from 'lucide-react';
import { UserForm } from '../components/UserForm';
import { useUser, useUserMutations } from '../hooks/useUsers';
import { Loader } from '../../../components/ui/Loader';
import { ErrorState } from '../../../components/ui/ErrorState';
import { UpdateUserFormValues } from '../validation/userSchemas';

export const EditUserPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const userId = Number(id);
  const navigate = useNavigate();

  const { user, isLoading, error, refetch } = useUser(userId);
  const { updateUser, isSubmitting } = useUserMutations();

  const handleSubmit = async (values: UpdateUserFormValues) => {
    if (!userId) return;
    const updated = await updateUser(userId, values);
    if (updated) {
      navigate('/users');
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-in fade-in duration-300">
      {/* Top Navigation Bar */}
      <div className="flex items-center space-x-4">
        <button
          onClick={() => navigate('/users')}
          className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
          title="Back to Users List"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <div className="flex items-center space-x-2 text-purple-400 text-xs font-semibold uppercase tracking-wider">
            <Edit3 className="w-3.5 h-3.5" />
            <span>Edit Profile</span>
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            Update User #{userId}
          </h1>
        </div>
      </div>

      {/* Main Glassmorphic Form Card */}
      <div className="glass-card rounded-2xl p-6 sm:p-8 border border-slate-800 shadow-xl">
        {isLoading ? (
          <div className="py-16 flex justify-center">
            <Loader size="lg" message="Fetching user information..." />
          </div>
        ) : error ? (
          <ErrorState message={error} onRetry={refetch} />
        ) : user ? (
          <div className="space-y-6">
            <div className="border-b border-slate-800/80 pb-4">
              <h2 className="text-base font-semibold text-slate-100">
                Editing: {user.firstName} {user.lastName}
              </h2>
              <p className="text-xs text-slate-400">Email: {user.email}</p>
            </div>

            <UserForm
              mode="edit"
              initialValues={{
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
                phone: user.phone || '',
                role: user.role,
              }}
              onSubmit={handleSubmit}
              onCancel={() => navigate('/users')}
              isLoading={isSubmitting}
            />
          </div>
        ) : null}
      </div>
    </div>
  );
};
