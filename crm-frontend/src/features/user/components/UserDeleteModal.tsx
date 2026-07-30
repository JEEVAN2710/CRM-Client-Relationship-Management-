import React from 'react';
import { Modal } from '../../../components/ui/Modal';
import { User } from '../types/user.types';

export interface UserDeleteModalProps {
  user: User | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isLoading?: boolean;
}

export const UserDeleteModal: React.FC<UserDeleteModalProps> = ({
  user,
  isOpen,
  onClose,
  onConfirm,
  isLoading = false,
}) => {
  if (!user) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      onConfirm={onConfirm}
      title="Delete User Account"
      description="This action will perform a soft deletion on the user record."
      confirmText="Yes, Delete User"
      cancelText="Cancel"
      variant="danger"
      isLoading={isLoading}
    >
      <div className="py-2">
        <p>
          Are you sure you want to delete{' '}
          <span className="font-semibold text-slate-100">
            {user.firstName} {user.lastName}
          </span>{' '}
          (<span className="text-brand-400">{user.email}</span>)?
        </p>
        <p className="text-xs text-slate-400 mt-2">
          The user will no longer be able to log in or access CRM features.
        </p>
      </div>
    </Modal>
  );
};
