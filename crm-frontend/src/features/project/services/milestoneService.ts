import { api } from '../../../services/api';

const BASE = '/api/projects';

export const milestoneService = {
  create: (projectId: number, data: MilestoneRequest) =>
    api.post(`${BASE}/${projectId}/milestones`, data),
  
  update: (projectId: number, milestoneId: number, data: MilestoneRequest) =>
    api.put(`${BASE}/${projectId}/milestones/${milestoneId}`, data),
  
  delete: (projectId: number, milestoneId: number) =>
    api.delete(`${BASE}/${projectId}/milestones/${milestoneId}`),
  
  get: (projectId: number, milestoneId: number) =>
    api.get(`${BASE}/${projectId}/milestones/${milestoneId}`),
  
  search: (projectId: number, params: MilestoneSearchParams = {}) =>
    api.get(`${BASE}/${projectId}/milestones`, { params }),
  
  getStats: (projectId: number) =>
    api.get(`${BASE}/${projectId}/milestones/stats`),
  
  getTimeline: (projectId: number) =>
    api.get(`${BASE}/${projectId}/milestones/timeline`),
  
  getForCalendar: (start: string, end: string) =>
    api.get(`${BASE}/milestones/calendar`, { params: { start, end } }),
};

export interface Milestone {
  id: number;
  milestoneCode: string;
  projectId: number;
  projectCode: string;
  projectName: string;
  title: string;
  description?: string;
  status: string;
  statusLabel: string;
  priority: string;
  priorityLabel: string;
  startDate?: string;
  plannedEndDate?: string;
  actualCompletionDate?: string;
  completionPercentage: number;
  ownerEmployeeId?: number;
  ownerName?: string;
  ownerProfilePhoto?: string;
  ownerDesignation?: string;
  estimatedHours?: number;
  actualHours?: number;
  sequenceNumber: number;
  createdAt: string;
  updatedAt?: string;
  createdBy?: string;
}

export interface MilestoneRequest {
  title: string;
  description?: string;
  status: string;
  priority: string;
  startDate?: string;
  plannedEndDate?: string;
  ownerEmployeeId?: number;
  estimatedHours?: number;
  sequenceNumber?: number;
}

export interface MilestoneStats {
  totalMilestones: number;
  completed: number;
  pending: number;
  delayed: number;
  upcoming: number;
  averageCompletion: number;
}

export interface MilestoneSearchParams {
  search?: string;
  status?: string;
  priority?: string;
  ownerId?: number;
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  size?: number;
  sort?: string;
}

export const MILESTONE_STATUSES = [
  { value: 'PLANNED', label: 'Planned', color: 'text-blue-400' },
  { value: 'NOT_STARTED', label: 'Not Started', color: 'text-gray-400' },
  { value: 'IN_PROGRESS', label: 'In Progress', color: 'text-yellow-400' },
  { value: 'ON_HOLD', label: 'On Hold', color: 'text-orange-400' },
  { value: 'COMPLETED', label: 'Completed', color: 'text-green-400' },
  { value: 'CANCELLED', label: 'Cancelled', color: 'text-red-400' },
];

export const MILESTONE_PRIORITIES = [
  { value: 'LOW', label: 'Low', color: 'text-blue-400' },
  { value: 'MEDIUM', label: 'Medium', color: 'text-yellow-400' },
  { value: 'HIGH', label: 'High', color: 'text-orange-400' },
  { value: 'CRITICAL', label: 'Critical', color: 'text-red-400' },
];
