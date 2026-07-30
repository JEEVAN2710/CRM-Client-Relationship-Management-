import { api } from '../../../services/api';
import {
  User,
  CreateUserParams,
  UpdateUserParams,
  UserFilterCriteria,
  PaginatedResponse,
} from '../types/user.types';

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  errors?: string[];
  timestamp: string;
}

export const getUsersApi = async (
  page = 0,
  size = 10,
  sortBy = 'createdAt',
  sortDir = 'desc'
): Promise<PaginatedResponse<User>> => {
  const response = await api.get<ApiResponse<PaginatedResponse<User>>>('/api/users', {
    params: { page, size, sortBy, sortDir },
  });
  return response.data.data;
};

export const getUserByIdApi = async (id: number): Promise<User> => {
  const response = await api.get<ApiResponse<User>>(`/api/users/${id}`);
  return response.data.data;
};

export const createUserApi = async (data: CreateUserParams): Promise<User> => {
  const response = await api.post<ApiResponse<User>>('/api/users', data);
  return response.data.data;
};

export const updateUserApi = async (id: number, data: UpdateUserParams): Promise<User> => {
  const response = await api.put<ApiResponse<User>>(`/api/users/${id}`, data);
  return response.data.data;
};

export const deleteUserApi = async (id: number): Promise<void> => {
  await api.delete(`/api/users/${id}`);
};

export const activateUserApi = async (id: number): Promise<User> => {
  const response = await api.patch<ApiResponse<User>>(`/api/users/${id}/activate`);
  return response.data.data;
};

export const deactivateUserApi = async (id: number): Promise<User> => {
  const response = await api.patch<ApiResponse<User>>(`/api/users/${id}/deactivate`);
  return response.data.data;
};

export const searchUsersApi = async (
  criteria: UserFilterCriteria
): Promise<PaginatedResponse<User>> => {
  const params: Record<string, string | number | boolean> = {
    page: criteria.page,
    size: criteria.size,
    sortBy: criteria.sortBy,
    sortDir: criteria.sortDir,
  };

  if (criteria.name) params.name = criteria.name;
  if (criteria.email) params.email = criteria.email;
  if (criteria.role) params.role = criteria.role;

  if (criteria.status === 'active') {
    params.status = true;
  } else if (criteria.status === 'inactive') {
    params.status = false;
  }

  const response = await api.get<ApiResponse<PaginatedResponse<User>>>('/api/users/search', {
    params,
  });
  return response.data.data;
};
