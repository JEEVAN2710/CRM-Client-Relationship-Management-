export type Role = 'ADMIN' | 'CRM_MANAGER' | 'HR_EXECUTIVE' | 'HR_MANAGER' | 'SALES' | 'SALES_MANAGER' | 'SUPPORT' | 'PROJECT_MANAGER' | 'TEAM_LEAD' | 'EMPLOYEE';

export interface User {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  role: Role;
  enabled: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthenticationResponse {
  token: string;
  tokenType: string;
  user: User;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  errors?: string[];
  timestamp?: string;
}

export interface ApiErrorResponse {
  status: number;
  error: string;
  message: string;
  path: string;
  fieldErrors?: Record<string, string>;
  timestamp?: string;
}

