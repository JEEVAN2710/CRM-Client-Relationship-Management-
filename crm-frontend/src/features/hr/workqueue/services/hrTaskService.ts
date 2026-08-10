import api from '../../../../services/api';

export interface HrTask {
  id: number;
  title: string;
  taskType: string;
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED';
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  assigneeId?: number;
  assigneeName?: string;
}

export const hrTaskService = {
  getTasks: async () => {
    return api.get('/api/hr/tasks');
  },
  createTask: async (data: { title: string; taskType: string; priority: string; assigneeId?: number }) => {
    return api.post('/api/hr/tasks', data);
  },
  updateTask: async (id: number, data: Partial<HrTask>) => {
    return api.put(`/api/hr/tasks/${id}`, data);
  },
  updateTaskStatus: async (id: number, status: string) => {
    return api.put(`/api/hr/tasks/${id}/status`, { status });
  }
};
