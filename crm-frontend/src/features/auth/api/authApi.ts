import { api } from '../../../services/api';
import { AuthenticationResponse, LoginCredentials, User } from '../types';

export interface RegisterRequest {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  password: string;
  role: 'ADMIN' | 'MANAGER' | 'SALES' | 'SUPPORT';
}

export interface UpdateProfileRequest {
  firstName: string;
  lastName: string;
  phone?: string;
  password?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  errors?: string[];
  timestamp: string;
}

export const loginApi = async (
  credentials: LoginCredentials
): Promise<ApiResponse<AuthenticationResponse>> => {
  const response = await api.post<ApiResponse<AuthenticationResponse>>(
    '/api/auth/login',
    credentials
  );
  return response.data;
};

export const registerApi = async (
  data: RegisterRequest
): Promise<ApiResponse<AuthenticationResponse>> => {
  const response = await api.post<ApiResponse<AuthenticationResponse>>(
    '/api/auth/register',
    data
  );
  return response.data;
};

export const updateProfileApi = async (
  data: UpdateProfileRequest
): Promise<ApiResponse<User>> => {
  const response = await api.put<ApiResponse<User>>(
    '/api/auth/profile',
    data
  );
  return response.data;
};
