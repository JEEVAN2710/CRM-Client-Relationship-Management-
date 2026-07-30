import { useState, useCallback, useEffect } from 'react';
import toast from 'react-hot-toast';
import {
  User,
  UserFilterCriteria,
  PaginatedResponse,
  CreateUserParams,
  UpdateUserParams,
} from '../types/user.types';
import {
  searchUsersApi,
  getUserByIdApi,
  createUserApi,
  updateUserApi,
  deleteUserApi,
  activateUserApi,
  deactivateUserApi,
} from '../api/userApi';

export const useUsers = (initialCriteria?: Partial<UserFilterCriteria>) => {
  const [criteria, setCriteria] = useState<UserFilterCriteria>({
    name: '',
    email: '',
    role: '',
    status: '',
    page: 0,
    size: 10,
    sortBy: 'createdAt',
    sortDir: 'desc',
    ...initialCriteria,
  });

  const [data, setData] = useState<PaginatedResponse<User> | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchUsers = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await searchUsersApi(criteria);
      setData(response);
    } catch (err: any) {
      const errMsg = err.response?.data?.message || 'Failed to fetch users list';
      setError(errMsg);
      toast.error(errMsg);
    } finally {
      setIsLoading(false);
    }
  }, [criteria]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const updateFilters = (newFilters: Partial<UserFilterCriteria>) => {
    setCriteria((prev) => ({
      ...prev,
      ...newFilters,
      page: 0, // Reset to first page on filter change
    }));
  };

  const setPage = (page: number) => {
    setCriteria((prev) => ({ ...prev, page }));
  };

  const setPageSize = (size: number) => {
    setCriteria((prev) => ({ ...prev, size, page: 0 }));
  };

  const toggleSort = (field: string) => {
    setCriteria((prev) => ({
      ...prev,
      sortBy: field,
      sortDir: prev.sortBy === field && prev.sortDir === 'asc' ? 'desc' : 'asc',
      page: 0,
    }));
  };

  return {
    users: data?.content || [],
    pagination: data,
    criteria,
    isLoading,
    error,
    refetch: fetchUsers,
    updateFilters,
    setPage,
    setPageSize,
    toggleSort,
  };
};

export const useUser = (id?: number) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchUser = useCallback(async () => {
    if (!id) return;
    setIsLoading(true);
    setError(null);
    try {
      const fetchedUser = await getUserByIdApi(id);
      setUser(fetchedUser);
    } catch (err: any) {
      const errMsg = err.response?.data?.message || 'Failed to load user details';
      setError(errMsg);
      toast.error(errMsg);
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  return { user, isLoading, error, refetch: fetchUser };
};

export const useUserMutations = () => {
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const createUser = async (params: CreateUserParams): Promise<User | null> => {
    setIsSubmitting(true);
    try {
      const created = await createUserApi(params);
      toast.success('User account created successfully!');
      return created;
    } catch (err: any) {
      const errMsg = err.response?.data?.message || 'Failed to create user account';
      toast.error(errMsg);
      return null;
    } finally {
      setIsSubmitting(false);
    }
  };

  const updateUser = async (id: number, params: UpdateUserParams): Promise<User | null> => {
    setIsSubmitting(true);
    try {
      const updated = await updateUserApi(id, params);
      toast.success('User updated successfully!');
      return updated;
    } catch (err: any) {
      const errMsg = err.response?.data?.message || 'Failed to update user';
      toast.error(errMsg);
      return null;
    } finally {
      setIsSubmitting(false);
    }
  };

  const deleteUser = async (id: number): Promise<boolean> => {
    setIsSubmitting(true);
    try {
      await deleteUserApi(id);
      toast.success('User deleted successfully!');
      return true;
    } catch (err: any) {
      const errMsg = err.response?.data?.message || 'Failed to delete user';
      toast.error(errMsg);
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  const activateUser = async (id: number): Promise<boolean> => {
    setIsSubmitting(true);
    try {
      await activateUserApi(id);
      toast.success('User activated successfully!');
      return true;
    } catch (err: any) {
      const errMsg = err.response?.data?.message || 'Failed to activate user';
      toast.error(errMsg);
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  const deactivateUser = async (id: number): Promise<boolean> => {
    setIsSubmitting(true);
    try {
      await deactivateUserApi(id);
      toast.success('User deactivated successfully!');
      return true;
    } catch (err: any) {
      const errMsg = err.response?.data?.message || 'Failed to deactivate user';
      toast.error(errMsg);
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    isSubmitting,
    createUser,
    updateUser,
    deleteUser,
    activateUser,
    deactivateUser,
  };
};
