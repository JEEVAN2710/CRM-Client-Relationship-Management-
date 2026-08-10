import axios from 'axios';
import { ProjectIssue, ProjectIssueRequest, IssueSearchParams, ProjectIssueComment, ProjectIssueAttachment, IssueStatus } from '../types/issue.types';

const API_BASE_URL = '/api/projects';

export const issueService = {
  getIssues: async (projectId: string, params?: IssueSearchParams): Promise<ProjectIssue[]> => {
    const response = await axios.get(`${API_BASE_URL}/${projectId}/issues`, { params });
    return response.data;
  },

  getIssue: async (projectId: string, issueId: string): Promise<ProjectIssue> => {
    const response = await axios.get(`${API_BASE_URL}/${projectId}/issues/${issueId}`);
    return response.data;
  },

  createIssue: async (projectId: string, data: ProjectIssueRequest): Promise<ProjectIssue> => {
    const response = await axios.post(`${API_BASE_URL}/${projectId}/issues`, data);
    return response.data;
  },

  updateIssue: async (projectId: string, issueId: string, data: Partial<ProjectIssueRequest>): Promise<ProjectIssue> => {
    const response = await axios.put(`${API_BASE_URL}/${projectId}/issues/${issueId}`, data);
    return response.data;
  },

  deleteIssue: async (projectId: string, issueId: string): Promise<void> => {
    await axios.delete(`${API_BASE_URL}/${projectId}/issues/${issueId}`);
  },

  updateIssueStatus: async (projectId: string, issueId: string, status: IssueStatus): Promise<ProjectIssue> => {
    const response = await axios.patch(`${API_BASE_URL}/${projectId}/issues/${issueId}/status`, { status });
    return response.data;
  },

  addComment: async (projectId: string, issueId: string, content: string): Promise<ProjectIssueComment> => {
    const response = await axios.post(`${API_BASE_URL}/${projectId}/issues/${issueId}/comments`, { content });
    return response.data;
  },

  uploadAttachment: async (projectId: string, issueId: string, file: File): Promise<ProjectIssueAttachment> => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await axios.post(`${API_BASE_URL}/${projectId}/issues/${issueId}/attachments`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
};
