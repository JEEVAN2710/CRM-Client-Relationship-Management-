import React, { createContext, useState, useEffect, ReactNode } from 'react';
import toast from 'react-hot-toast';
import { User, LoginCredentials } from '../types';
import { loginApi, registerApi, updateProfileApi, RegisterRequest, UpdateProfileRequest } from '../api/authApi';
import { storage } from '../../../utils/storage';

export interface AuthContextType {
  currentUser: User | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  isLoading: boolean;
  login: (credentials: LoginCredentials) => Promise<boolean>;
  register: (data: RegisterRequest) => Promise<boolean>;
  logout: () => void;
  updateUser: (user: User) => void;
  updateProfile: (data: UpdateProfileRequest) => Promise<boolean>;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const storedToken = storage.getToken();
    const storedUser = storage.getUser();

    if (storedToken && storedUser) {
      setToken(storedToken);
      setCurrentUser(storedUser);
    }
    setIsLoading(false);
  }, []);

  const login = async (credentials: LoginCredentials): Promise<boolean> => {
    try {
      const response = await loginApi(credentials);
      if (response.success && response.data) {
        const { token: jwtToken, user } = response.data;
        storage.setToken(jwtToken);
        storage.setUser(user);
        setToken(jwtToken);
        setCurrentUser(user);
        toast.success(`Welcome back, ${user.firstName}!`);
        return true;
      }
      return false;
    } catch (error: any) {
      const errorMsg =
        error.response?.data?.message || 'Invalid email or password. Please try again.';
      toast.error(errorMsg);
      return false;
    }
  };

  const register = async (data: RegisterRequest): Promise<boolean> => {
    try {
      const response = await registerApi(data);
      if (response.success && response.data) {
        const { token: jwtToken, user } = response.data;
        storage.setToken(jwtToken);
        storage.setUser(user);
        setToken(jwtToken);
        setCurrentUser(user);
        toast.success(`Account created! Welcome to CRM, ${user.firstName}.`);
        return true;
      }
      return false;
    } catch (error: any) {
      const errorMsg =
        error.response?.data?.message || 'Registration failed. Please check details and try again.';
      toast.error(errorMsg);
      return false;
    }
  };

  const logout = () => {
    storage.clearStorage();
    setToken(null);
    setCurrentUser(null);
    toast.success('Logged out successfully');
  };

  const updateUser = (user: User) => {
    storage.setUser(user);
    setCurrentUser(user);
  };

  const updateProfile = async (data: UpdateProfileRequest): Promise<boolean> => {
    try {
      const response = await updateProfileApi(data);
      if (response.success && response.data) {
        const updatedUser = response.data;
        storage.setUser(updatedUser);
        setCurrentUser(updatedUser);
        toast.success('Profile updated successfully!');
        return true;
      }
      return false;
    } catch (error: any) {
      const errorMsg =
        error.response?.data?.message || 'Failed to update profile. Please try again.';
      toast.error(errorMsg);
      return false;
    }
  };

  const value = {
    currentUser,
    token,
    isAuthenticated: !!token,
    loading: isLoading,
    isLoading,
    login,
    register,
    logout,
    updateUser,
    updateProfile,
  };

  return (
    <AuthContext.Provider
      value={value}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = React.useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
