import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  UserPlus,
  Eye,
  Edit2,
  Trash2,
  CheckCircle,
  Ban,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Users,
} from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { Pagination } from '../../../components/ui/Pagination';
import { EmptyState } from '../../../components/ui/EmptyState';
import { ErrorState } from '../../../components/ui/ErrorState';
import { Loader } from '../../../components/ui/Loader';
import { UserRoleBadge, UserStatusBadge } from '../components/UserBadge';
import { UserFilterBar } from '../components/UserFilterBar';
import { UserDeleteModal } from '../components/UserDeleteModal';
import { useUsers, useUserMutations } from '../hooks/useUsers';
import { formatDate } from '../services/userService';
import { User } from '../types/user.types';

export const UsersListPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    users,
    pagination,
    criteria,
    isLoading,
    error,
    refetch,
    updateFilters,
    setPage,
    setPageSize,
    toggleSort,
  } = useUsers();

  const { activateUser, deactivateUser, deleteUser, isSubmitting } = useUserMutations();

  const [selectedDeleteUser, setSelectedDeleteUser] = useState<User | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  const handleOpenDelete = (user: User) => {
    setSelectedDeleteUser(user);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!selectedDeleteUser) return;
    const success = await deleteUser(selectedDeleteUser.id);
    if (success) {
      setIsDeleteModalOpen(false);
      setSelectedDeleteUser(null);
      refetch();
    }
  };

  const handleToggleStatus = async (user: User) => {
    if (user.enabled) {
      const success = await deactivateUser(user.id);
      if (success) refetch();
    } else {
      const success = await activateUser(user.id);
      if (success) refetch();
    }
  };

  const renderSortIcon = (field: string) => {
    if (criteria.sortBy !== field) {
      return <ArrowUpDown className="w-3.5 h-3.5 text-crm-muted ml-1.5 inline" />;
    }
    return criteria.sortDir === 'asc' ? (
      <ArrowUp className="w-3.5 h-3.5 text-brand-400 ml-1.5 inline" />
    ) : (
      <ArrowDown className="w-3.5 h-3.5 text-brand-400 ml-1.5 inline" />
    );
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-3">
            <div className="p-2.5 rounded-xl bg-brand-500/10 text-brand-400 border border-brand-500/20">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-crm-text tracking-tight">User Management</h1>
              <p className="text-sm text-crm-muted">
                Manage accounts, assign roles, activate/deactivate, and audit access.
              </p>
            </div>
          </div>
        </div>
        <Button
          variant="primary"
          size="md"
          onClick={() => navigate('/users/create')}
          className="flex items-center space-x-2 shadow-lg shadow-brand-500/20"
        >
          <UserPlus className="w-4 h-4" />
          <span>Add New User</span>
        </Button>
      </div>

      {/* Filter & Search Controls */}
      <UserFilterBar criteria={criteria} onFilterChange={updateFilters} />

      {/* Main Content Area */}
      <div className="glass-card rounded-2xl border border-crm-border overflow-hidden shadow-xl">
        {isLoading ? (
          <div className="py-20 flex justify-center">
            <Loader size="lg" message="Loading CRM user directory..." />
          </div>
        ) : error ? (
          <div className="p-8">
            <ErrorState message={error} onRetry={refetch} />
          </div>
        ) : users.length === 0 ? (
          <div className="p-8">
            <EmptyState
              title="No users match your criteria"
              description="Try adjusting your search terms, role filters, or status options."
              actionLabel="Add New User"
              onAction={() => navigate('/users/create')}
            />
          </div>
        ) : (
          <>
            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-crm-text">
                <thead className="bg-crm-bg/80 text-xs uppercase font-semibold text-crm-muted tracking-wider border-b border-crm-border">
                  <tr>
                    <th
                      onClick={() => toggleSort('firstName')}
                      className="py-3.5 px-5 cursor-pointer hover:text-crm-text transition-colors"
                    >
                      Name {renderSortIcon('firstName')}
                    </th>
                    <th
                      onClick={() => toggleSort('email')}
                      className="py-3.5 px-5 cursor-pointer hover:text-crm-text transition-colors"
                    >
                      Email {renderSortIcon('email')}
                    </th>
                    <th className="py-3.5 px-5">Phone</th>
                    <th className="py-3.5 px-5">Role</th>
                    <th className="py-3.5 px-5">Status</th>
                    <th
                      onClick={() => toggleSort('createdAt')}
                      className="py-3.5 px-5 cursor-pointer hover:text-crm-text transition-colors"
                    >
                      Created Date {renderSortIcon('createdAt')}
                    </th>
                    <th className="py-3.5 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {users.map((user) => (
                    <tr
                      key={user.id}
                      className="hover:bg-crm-surface/40 transition-colors group"
                    >
                      {/* Name */}
                      <td className="py-4 px-5 font-semibold text-crm-text">
                        {user.firstName} {user.lastName}
                      </td>

                      {/* Email */}
                      <td className="py-4 px-5 text-crm-text font-mono text-xs">
                        {user.email}
                      </td>

                      {/* Phone */}
                      <td className="py-4 px-5 text-crm-muted text-xs">
                        {user.phone || '—'}
                      </td>

                      {/* Role */}
                      <td className="py-4 px-5">
                        <UserRoleBadge role={user.role} />
                      </td>

                      {/* Status */}
                      <td className="py-4 px-5">
                        <UserStatusBadge enabled={user.enabled} isDeleted={user.isDeleted} />
                      </td>

                      {/* Created Date */}
                      <td className="py-4 px-5 text-crm-muted text-xs">
                        {formatDate(user.createdAt)}
                      </td>

                      {/* Row Actions */}
                      <td className="py-4 px-5 text-right">
                        <div className="flex items-center justify-end space-x-1 opacity-90 group-hover:opacity-100 transition-opacity">
                          {/* View Detail */}
                          <button
                            onClick={() => navigate(`/users/${user.id}`)}
                            className="p-1.5 rounded-lg text-crm-muted hover:text-brand-400 hover:bg-crm-surface transition-colors"
                            title="View User Details"
                          >
                            <Eye className="w-4 h-4" />
                          </button>

                          {/* Edit */}
                          <button
                            onClick={() => navigate(`/users/${user.id}/edit`)}
                            className="p-1.5 rounded-lg text-crm-muted hover:text-purple-400 hover:bg-crm-surface transition-colors"
                            title="Edit User"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>

                          {/* Activate / Deactivate */}
                          <button
                            onClick={() => handleToggleStatus(user)}
                            className={`p-1.5 rounded-lg transition-colors ${
                              user.enabled
                                ? 'text-amber-400/80 hover:text-amber-300 hover:bg-crm-surface'
                                : 'text-emerald-400/80 hover:text-emerald-300 hover:bg-crm-surface'
                            }`}
                            title={user.enabled ? 'Deactivate User' : 'Activate User'}
                          >
                            {user.enabled ? (
                              <Ban className="w-4 h-4" />
                            ) : (
                              <CheckCircle className="w-4 h-4" />
                            )}
                          </button>

                          {/* Delete */}
                          <button
                            onClick={() => handleOpenDelete(user)}
                            className="p-1.5 rounded-lg text-crm-muted hover:text-red-400 hover:bg-crm-surface transition-colors"
                            title="Delete User"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls */}
            {pagination && (
              <Pagination
                currentPage={pagination.pageNumber}
                totalPages={pagination.totalPages}
                pageSize={pagination.pageSize}
                totalElements={pagination.totalElements}
                onPageChange={setPage}
                onPageSizeChange={setPageSize}
              />
            )}
          </>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <UserDeleteModal
        user={selectedDeleteUser}
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleConfirmDelete}
        isLoading={isSubmitting}
      />
    </div>
  );
};
