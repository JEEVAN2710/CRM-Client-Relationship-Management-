export type UserRole = 'ADMIN' | 'CRM_MANAGER' | 'HR_EXECUTIVE' | 'HR_MANAGER' | 'SALES' | 'SALES_MANAGER' | 'SUPPORT' | 'PROJECT_MANAGER' | 'TEAM_LEAD' | 'EMPLOYEE';

export interface User {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  role: UserRole;
  enabled: boolean;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateUserParams {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  password: string;
  role: UserRole;
}

export interface UpdateUserParams {
  firstName: string;
  lastName: string;
  phone?: string;
  role: UserRole;
}

export interface UserFilterCriteria {
  name?: string;
  email?: string;
  role?: UserRole | '';
  status?: 'active' | 'inactive' | 'deleted' | '';
  page: number;
  size: number;
  sortBy: string;
  sortDir: 'asc' | 'desc';
}

export interface PaginatedResponse<T> {
  content: T[];
  pageNumber: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  isFirst: boolean;
  isLast: boolean;
  hasNext: boolean;
  hasPrevious: boolean;
}

