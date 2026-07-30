import { api } from '../../../services/api';
import { CreateLeadData, UpdateLeadData, ConvertLeadData, LeadStatus } from '../types';

export const leadApi = {
  getLeads: async (params: { page?: number; size?: number; sortBy?: string; direction?: string }) => {
    const res = await api.get('/api/leads', { params });
    return res.data;
  },

  searchLeads: async (params: { 
    query?: string; 
    status?: string; 
    rating?: string; 
    source?: string; 
    converted?: boolean; 
    assignedTo?: number; 
    page?: number; 
    size?: number; 
    sortBy?: string; 
    direction?: string; 
  }) => {
    const res = await api.get('/api/leads/search', { params });
    return res.data;
  },

  getLeadById: async (id: number) => {
    const res = await api.get(`/api/leads/${id}`);
    return res.data;
  },

  createLead: async (data: CreateLeadData) => {
    const res = await api.post('/api/leads', data);
    return res.data;
  },

  updateLead: async (id: number, data: UpdateLeadData) => {
    const res = await api.put(`/api/leads/${id}`, data);
    return res.data;
  },

  deleteLead: async (id: number) => {
    const res = await api.delete(`/api/leads/${id}`);
    return res.data;
  },

  updateStatus: async (id: number, status: LeadStatus) => {
    const res = await api.patch(`/api/leads/${id}/status`, { status });
    return res.data;
  },

  assignLead: async (id: number, userId: number) => {
    const res = await api.patch(`/api/leads/${id}/assign`, null, { params: { userId } });
    return res.data;
  },

  convertLead: async (id: number, data: ConvertLeadData) => {
    const res = await api.post(`/api/leads/${id}/convert`, data);
    return res.data;
  }
};
