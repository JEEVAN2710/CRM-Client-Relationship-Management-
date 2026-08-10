import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Edit2,
  Mail,
  Phone,
  Shield,
  Calendar,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { Loader } from '../../../components/ui/Loader';
import { ErrorState } from '../../../components/ui/ErrorState';
import { UserRoleBadge, UserStatusBadge } from '../components/UserBadge';
import { useUser, useUserMutations } from '../hooks/useUsers';
import { formatDate } from '../services/userService';

export const UserDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const userId = Number(id);
  const navigate = useNavigate();

  const { user, isLoading, error, refetch } = useUser(userId);
  const { activateUser, deactivateUser, isSubmitting } = useUserMutations();

  const handleToggleStatus = async () => {
    if (!user) return;
    if (user.enabled) {
      const success = await deactivateUser(user.id);
      if (success) refetch();
    } else {
      const success = await activateUser(user.id);
      if (success) refetch();
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-300">
      {/* Top Header Controls */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <button
            onClick={() => navigate('/users')}
            className="p-2 rounded-xl bg-crm-bg border border-crm-border text-crm-muted hover:text-crm-text hover:bg-crm-surface transition-colors"
            title="Back to Users List"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-crm-text tracking-tight">User Details</h1>
            <p className="text-xs text-crm-muted">View complete account profile and security metadata.</p>
          </div>
        </div>

        {user && (
          <div className="flex items-center space-x-3">
            <Button
              variant="outline"
              size="md"
              onClick={handleToggleStatus}
              isLoading={isSubmitting}
              className="flex items-center space-x-2"
            >
              {user.enabled ? (
                <>
                  <XCircle className="w-4 h-4 text-amber-400" />
                  <span>Deactivate Account</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>Activate Account</span>
                </>
              )}
            </Button>

            <Button
              variant="primary"
              size="md"
              onClick={() => navigate(`/users/${userId}/edit`)}
              className="flex items-center space-x-2 shadow-lg shadow-brand-500/20"
            >
              <Edit2 className="w-4 h-4" />
              <span>Edit Profile</span>
            </Button>
          </div>
        )}
      </div>

      {/* Main Glassmorphic Profile Card */}
      <div className="glass-card rounded-2xl p-6 sm:p-8 border border-crm-border shadow-2xl">
        {isLoading ? (
          <div className="py-20 flex justify-center">
            <Loader size="lg" message="Loading user profile details..." />
          </div>
        ) : error ? (
          <ErrorState message={error} onRetry={refetch} />
        ) : user ? (
          <div className="space-y-8">
            {/* User Banner Header */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-6 border-b border-crm-border gap-4">
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-500/20 to-purple-500/20 border border-brand-500/30 flex items-center justify-center text-brand-300 font-bold text-2xl shadow-inner">
                  {user.firstName[0]}
                  {user.lastName[0]}
                </div>
                <div>
                  <h2 className="text-xl font-bold text-crm-text">
                    {user.firstName} {user.lastName}
                  </h2>
                  <p className="text-xs text-crm-muted font-mono mt-0.5">{user.email}</p>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <UserRoleBadge role={user.role} />
                <UserStatusBadge enabled={user.enabled} isDeleted={user.isDeleted} />
              </div>
            </div>

            {/* Profile Grid Detail Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Email Address */}
              <div className="p-4 rounded-xl bg-crm-bg/60 border border-crm-border/80 flex items-start space-x-3">
                <div className="p-2 rounded-lg bg-brand-500/10 text-brand-400">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-crm-muted uppercase tracking-wider block">
                    Email Address
                  </label>
                  <span className="text-sm font-medium text-crm-text font-mono">
                    {user.email}
                  </span>
                </div>
              </div>

              {/* Phone Number */}
              <div className="p-4 rounded-xl bg-crm-bg/60 border border-crm-border/80 flex items-start space-x-3">
                <div className="p-2 rounded-lg bg-purple-500/10 text-purple-400">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-crm-muted uppercase tracking-wider block">
                    Phone Number
                  </label>
                  <span className="text-sm font-medium text-crm-text">
                    {user.phone || 'Not provided'}
                  </span>
                </div>
              </div>

              {/* Role & Privileges */}
              <div className="p-4 rounded-xl bg-crm-bg/60 border border-crm-border/80 flex items-start space-x-3">
                <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400">
                  <Shield className="w-5 h-5" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-crm-muted uppercase tracking-wider block">
                    Assigned Role
                  </label>
                  <div className="mt-1">
                    <UserRoleBadge role={user.role} />
                  </div>
                </div>
              </div>

              {/* Created Date */}
              <div className="p-4 rounded-xl bg-crm-bg/60 border border-crm-border/80 flex items-start space-x-3">
                <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400">
                  <Calendar className="w-5 h-5" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-crm-muted uppercase tracking-wider block">
                    Account Created
                  </label>
                  <span className="text-sm font-medium text-crm-text">
                    {formatDate(user.createdAt)}
                  </span>
                </div>
              </div>
            </div>

            {/* Back Button */}
            <div className="pt-4 border-t border-crm-border flex justify-end">
              <Button variant="outline" size="md" onClick={() => navigate('/users')}>
                Back to Users List
              </Button>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
};
