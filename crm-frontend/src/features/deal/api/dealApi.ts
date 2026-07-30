import api from '../../../services/api';
import { CRMDeal, CreateDealRequest, UpdateDealRequest, DealStage, DealStatus } from '../../../types/crm.types';

export interface PageResponse<T> {
  content: T[];
  pageNumber: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  isLast: boolean;
}

export const dealApi = {
  getDeals: async (params?: {
    query?: string;
    stage?: DealStage;
    status?: DealStatus;
    assignedTo?: number;
    customerId?: number;
    contactId?: number;
    page?: number;
    size?: number;
    sortBy?: string;
    direction?: string;
  }) => {
    const response = await api.get<PageResponse<CRMDeal>>('/api/deals', { params });
    return response.data;
  },

  getDealById: async (id: number) => {
    const response = await api.get<CRMDeal>(`/api/deals/${id}`);
    return response.data;
  },

  createDeal: async (data: CreateDealRequest) => {
    const response = await api.post<CRMDeal>('/api/deals', data);
    return response.data;
  },

  updateDeal: async (id: number, data: UpdateDealRequest) => {
    const response = await api.put<CRMDeal>(`/api/deals/${id}`, data);
    return response.data;
  },

  updateStage: async (id: number, stage: DealStage, lossReason?: string) => {
    const response = await api.patch<CRMDeal>(`/api/deals/${id}/stage`, { stage, lossReason });
    return response.data;
  },

  deleteDeal: async (id: number) => {
    await api.delete(`/api/deals/${id}`);
  }
};
