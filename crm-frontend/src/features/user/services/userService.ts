import { UserRole } from '../types/user.types';

export const formatDate = (dateString: string): string => {
  if (!dateString) return 'N/A';
  try {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  } catch {
    return dateString;
  }
};

export const getRoleBadgeVariant = (role: UserRole) => {
  switch (role) {
    case 'ADMIN':
      return 'purple';
    case 'SALES_MANAGER':
      return 'info';
    case 'SALES':
      return 'amber';
    case 'SUPPORT':
      return 'active';
    default:
      return 'info';
  }
};

export const getUserStatusVariant = (enabled: boolean, isDeleted: boolean) => {
  if (isDeleted) return 'deleted';
  return enabled ? 'active' : 'inactive';
};

export const getUserStatusLabel = (enabled: boolean, isDeleted: boolean) => {
  if (isDeleted) return 'Deleted';
  return enabled ? 'Active' : 'Inactive';
};

