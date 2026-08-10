import { api } from '../../../services/api';

const BASE = '/api/projects';

export const projectTeamService = {
  // Team CRUD
  addMember: (projectId: number, data: TeamMemberRequest) =>
    api.post(`${BASE}/${projectId}/team`, data),

  updateMember: (projectId: number, memberId: number, data: TeamMemberRequest) =>
    api.put(`${BASE}/${projectId}/team/${memberId}`, data),

  removeMember: (projectId: number, memberId: number) =>
    api.delete(`${BASE}/${projectId}/team/${memberId}`),

  deactivateMember: (projectId: number, memberId: number) =>
    api.patch(`${BASE}/${projectId}/team/${memberId}/deactivate`, {}),

  reactivateMember: (projectId: number, memberId: number) =>
    api.patch(`${BASE}/${projectId}/team/${memberId}/reactivate`, {}),

  // Search / list
  searchTeamMembers: (projectId: number, params: TeamSearchParams = {}) =>
    api.get(`${BASE}/${projectId}/team`, { params }),

  getTeamStats: (projectId: number) =>
    api.get(`${BASE}/${projectId}/team/stats`),

  // Employee profile tab
  getProjectsByEmployee: (employeeId: number) =>
    api.get(`${BASE}/team/by-employee/${employeeId}`),
};

// --------------- Types ---------------

export interface TeamMember {
  id: number;
  employeeId: number;
  employeeCode: string;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  phone?: string;
  department: string;
  designation: string;
  profilePhoto?: string;
  employmentStatus: string;
  projectId: number;
  projectCode: string;
  projectName: string;
  projectRole: string;
  projectRoleLabel: string;
  allocationPercentage: number;
  joinedDate: string;
  leftDate?: string;
  active: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface TeamMemberRequest {
  employeeId: number;
  projectRole: string;
  allocationPercentage: number;
  joinedDate: string;
}

export interface TeamStats {
  totalMembers: number;
  activeMembers: number;
  developers: number;
  qaEngineers: number;
  designers: number;
  managers: number;
  averageAllocation: number;
}

export interface TeamSearchParams {
  search?: string;
  department?: string;
  role?: string;
  active?: boolean;
  page?: number;
  size?: number;
}

export const PROJECT_ROLES = [
  { value: 'PROJECT_MANAGER',      label: 'Project Manager' },
  { value: 'TEAM_LEAD',            label: 'Team Lead' },
  { value: 'BACKEND_DEVELOPER',    label: 'Backend Developer' },
  { value: 'FRONTEND_DEVELOPER',   label: 'Frontend Developer' },
  { value: 'FULL_STACK_DEVELOPER', label: 'Full Stack Developer' },
  { value: 'UI_UX_DESIGNER',       label: 'UI/UX Designer' },
  { value: 'QA_ENGINEER',          label: 'QA Engineer' },
  { value: 'DEVOPS_ENGINEER',      label: 'DevOps Engineer' },
  { value: 'BUSINESS_ANALYST',     label: 'Business Analyst' },
  { value: 'PRODUCT_OWNER',        label: 'Product Owner' },
  { value: 'SCRUM_MASTER',         label: 'Scrum Master' },
  { value: 'INTERN',               label: 'Intern' },
];
