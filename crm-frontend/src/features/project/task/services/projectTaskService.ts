import api from '../../../../services/api';
import { ProjectTask, ProjectTaskComment, ProjectTaskChecklist, ProjectTaskTimeLog, ProjectTaskDependency } from '../types';

const API_URL = '/api/v1/projects/tasks';

export const projectTaskService = {
  getTasks: async (projectId: string): Promise<ProjectTask[]> => {
    const response = await api.get(`${API_URL}/project/${projectId}`);
    return response.data;
  },
  
  getTaskById: async (taskId: string): Promise<ProjectTask> => {
    const response = await api.get(`${API_URL}/${taskId}`);
    return response.data;
  },

  createTask: async (task: Partial<ProjectTask>): Promise<ProjectTask> => {
    const response = await api.post(API_URL, task);
    return response.data;
  },

  updateTask: async (taskId: string, updates: Partial<ProjectTask>): Promise<ProjectTask> => {
    const response = await api.put(`${API_URL}/${taskId}`, updates);
    return response.data;
  },

  deleteTask: async (taskId: string): Promise<void> => {
    await api.delete(`${API_URL}/${taskId}`);
  },

  // Comments
  getComments: async (taskId: string): Promise<ProjectTaskComment[]> => {
    const response = await api.get(`${API_URL}/${taskId}/comments`);
    return response.data;
  },
  addComment: async (taskId: string, content: string): Promise<ProjectTaskComment> => {
    const response = await api.post(`${API_URL}/${taskId}/comments`, { content });
    return response.data;
  },

  // Checklists
  getChecklists: async (taskId: string): Promise<ProjectTaskChecklist[]> => {
    const response = await api.get(`${API_URL}/${taskId}/checklists`);
    return response.data;
  },
  addChecklistItem: async (taskId: string, title: string): Promise<ProjectTaskChecklist> => {
    const response = await api.post(`${API_URL}/${taskId}/checklists`, { title });
    return response.data;
  },
  updateChecklistItem: async (taskId: string, itemId: string, isCompleted: boolean): Promise<ProjectTaskChecklist> => {
    const response = await api.put(`${API_URL}/${taskId}/checklists/${itemId}`, { isCompleted });
    return response.data;
  },

  // Time Logs
  getTimeLogs: async (taskId: string): Promise<ProjectTaskTimeLog[]> => {
    const response = await api.get(`${API_URL}/${taskId}/time-logs`);
    return response.data;
  },
  addTimeLog: async (taskId: string, log: Partial<ProjectTaskTimeLog>): Promise<ProjectTaskTimeLog> => {
    const response = await api.post(`${API_URL}/${taskId}/time-logs`, log);
    return response.data;
  },
  
  // Dependencies
  getDependencies: async (taskId: string): Promise<ProjectTaskDependency[]> => {
    const response = await api.get(`${API_URL}/${taskId}/dependencies`);
    return response.data;
  }
};
