import api from '../../../../services/api';

export interface LeaveRequest {
  id: string;
  userId: string;
  employee?: { firstName: string, lastName: string };
  userName?: string;
  leaveType: string;
  startDate: string;
  endDate: string;
  isHalfDay: boolean;
  reason: string;
  status: 'PENDING_MANAGER' | 'PENDING_HR' | 'APPROVED' | 'REJECTED' | 'CANCELLED';
  managerComment?: string;
  hrComment?: string;
  createdAt: string;
}

export const leaveService = {
  getMyBalance: async (year?: number) => {
    const url = year ? `/api/hr/leave/balance?year=${year}` : `/api/hr/leave/balance`;
    return api.get(url);
  },
  getMyLeaves: async () => {
    return api.get('/api/hr/leave/my-requests');
  },
  applyLeave: async (data: Partial<LeaveRequest>) => {
    return api.post('/api/hr/leave/apply', data);
  },
  getTeamApprovals: async () => {
    return api.get('/api/hr/leave/team-requests');
  },
  getHrApprovals: async () => {
    return api.get('/api/hr/leave/all-requests');
  },
  managerApprove: async (id: string, isApproved: boolean, comment: string) => {
    return api.post(`/api/hr/leave/${id}/manager-approve`, { approved: isApproved, comments: comment });
  },
  hrApprove: async (id: string, isApproved: boolean, comment: string) => {
    return api.post(`/api/hr/leave/${id}/hr-approve`, { approved: isApproved, comments: comment });
  },
  deleteLeave: async (id: string) => {
    return api.delete(`/api/hr/leave/${id}`);
  }
};
