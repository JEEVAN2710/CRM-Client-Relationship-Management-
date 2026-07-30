import React from 'react';
import { Badge } from '../../../components/ui/Badge';
import { UserRole } from '../types/user.types';
import {
  getRoleBadgeVariant,
  getUserStatusVariant,
  getUserStatusLabel,
} from '../services/userService';

export interface UserRoleBadgeProps {
  role: UserRole;
}

export const UserRoleBadge: React.FC<UserRoleBadgeProps> = ({ role }) => {
  return <Badge variant={getRoleBadgeVariant(role)}>{role}</Badge>;
};

export interface UserStatusBadgeProps {
  enabled: boolean;
  isDeleted: boolean;
}

export const UserStatusBadge: React.FC<UserStatusBadgeProps> = ({
  enabled,
  isDeleted,
}) => {
  const variant = getUserStatusVariant(enabled, isDeleted);
  const label = getUserStatusLabel(enabled, isDeleted);

  return <Badge variant={variant}>{label}</Badge>;
};
