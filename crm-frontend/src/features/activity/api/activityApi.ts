import { api } from '../../../services/api';
import { Activity, ActivitySearchCriteria } from '../types';

export interface PageResponse<T> {
  content: T[];
  pageNumber: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  isLast: boolean;
}

export const activityApi = {
  getAllActivities: async (page = 0, size = 10, sortBy = 'createdAt', direction = 'desc') => {
    const { data } = await api.get<{ data: PageResponse<Activity> }>('/api/activities', {
      params: { page, size, sortBy, direction }
    });
    return data.data;
  },

  getRecentActivities: async (limit = 10) => {
    const { data } = await api.get<{ data: PageResponse<Activity> }>('/api/activities/recent', {
      params: { limit }
    });
    return data.data;
  },

  getEntityActivities: async (entityType: string, entityId: number, page = 0, size = 10) => {
    const { data } = await api.get<{ data: PageResponse<Activity> }>(`/api/activities/entity/${entityType}/${entityId}`, {
      params: { page, size }
    });
    return data.data;
  },

  getUserActivities: async (userId: number, page = 0, size = 10) => {
    const { data } = await api.get<{ data: PageResponse<Activity> }>(`/api/activities/user/${userId}`, {
      params: { page, size }
    });
    return data.data;
  },

  searchActivities: async (criteria: ActivitySearchCriteria, page = 0, size = 10) => {
    const { data } = await api.get<{ data: PageResponse<Activity> }>('/api/activities/search', {
      params: { ...criteria, page, size }
    });
    return data.data;
  }
};
