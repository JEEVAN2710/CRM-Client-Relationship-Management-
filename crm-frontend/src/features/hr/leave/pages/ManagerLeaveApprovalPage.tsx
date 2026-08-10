import React, { useEffect, useState } from 'react';
import { leaveService, LeaveRequest } from '../services/leaveService';
import toast from 'react-hot-toast';
import { useAuth } from '../../../auth/context/AuthContext';

import { websocketService } from '../../../../services/websocketService';

export const ManagerLeaveApprovalPage: React.FC = () => {
  const { currentUser: user } = useAuth();
  const [requests, setRequests] = useState<LeaveRequest[]>([]);
  const [comments, setComments] = useState<Record<string, string>>({});
  const [activeTab, setActiveTab] = useState<'PENDING' | 'HISTORY' | 'ALL'>('PENDING');

  const isHr = user?.role === 'HR_MANAGER' || user?.role === 'ADMIN' || user?.role === 'HR_EXECUTIVE';

  useEffect(() => {
    if (!user) return; // Prevent race condition on first render when user is null

    let isMounted = true;

    const fetchRequests = async () => {
      try {
        const res = isHr ? await leaveService.getHrApprovals() : await leaveService.getTeamApprovals();
        if (isMounted) {
          const rawData = res.data?.data || res.data;
          const list = Array.isArray(rawData) ? rawData : [];
          // Exclude any leave requests belonging to deleted/non-existent users or soft-deleted records
          const validList = list.filter((r: any) => {
            if (!r || r.isDeleted === true) return false;
            if (!r.employee) return false;
            if (r.employee.isDeleted === true) return false;
            const firstName = r.employee.firstName;
            if (!firstName || firstName === 'null' || firstName === 'undefined') return false;
            return true;
          });
          setRequests(validList);
        }
      } catch (err) {
        if (isMounted) toast.error('Failed to load leave requests');
      }
    };

    fetchRequests();

    const unsubscribe = websocketService.subscribe('/topic/hr-leave', () => {
      fetchRequests();
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, [isHr, user]);

  const handleAction = async (req: LeaveRequest, isApproved: boolean) => {
    const comment = comments[req.id] || '';
    try {
      if (req.status === 'PENDING_HR' && isHr) {
        await leaveService.hrApprove(req.id, isApproved, comment);
        const newStatus = isApproved ? 'APPROVED' : 'REJECTED';
        toast.success(isApproved ? 'Leave approved (HR)' : 'Leave rejected (HR)');
        setRequests(reqs => reqs.map(r => r.id === req.id ? { ...r, status: newStatus as any, hrComment: comment } : r));
      } else {
        await leaveService.managerApprove(req.id, isApproved, comment);
        const newStatus = isApproved ? 'PENDING_HR' : 'REJECTED';
        toast.success(isApproved ? 'Leave approved' : 'Leave rejected');
        setRequests(reqs => reqs.map(r => r.id === req.id ? { ...r, status: newStatus as any, managerComment: comment } : r));
      }
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  const handleCommentChange = (id: string, val: string) => {
    setComments(prev => ({ ...prev, [id]: val }));
  };

  const filteredRequests = requests.filter(req => {
    if (activeTab === 'PENDING') {
      return req.status === 'PENDING_MANAGER' || req.status === 'PENDING_HR';
    }
    if (activeTab === 'HISTORY') {
      return req.status === 'APPROVED' || req.status === 'REJECTED';
    }
    return true; // ALL
  });

  return (
    <div className="p-6 h-full flex flex-col">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <h1 className="text-2xl font-bold text-crm-text">Leave Approvals</h1>

        {/* Tab Filters */}
        <div className="flex bg-crm-surface border border-crm-border p-1 rounded-lg">
          <button
            onClick={() => setActiveTab('PENDING')}
            className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors ${
              activeTab === 'PENDING'
                ? 'bg-crm-primary text-white shadow-sm'
                : 'text-crm-muted hover:text-crm-text'
            }`}
          >
            Pending Approvals ({requests.filter(r => r.status === 'PENDING_MANAGER' || r.status === 'PENDING_HR').length})
          </button>
          <button
            onClick={() => setActiveTab('HISTORY')}
            className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors ${
              activeTab === 'HISTORY'
                ? 'bg-crm-primary text-white shadow-sm'
                : 'text-crm-muted hover:text-crm-text'
            }`}
          >
            Approval History ({requests.filter(r => r.status === 'APPROVED' || r.status === 'REJECTED').length})
          </button>
          <button
            onClick={() => setActiveTab('ALL')}
            className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors ${
              activeTab === 'ALL'
                ? 'bg-crm-primary text-white shadow-sm'
                : 'text-crm-muted hover:text-crm-text'
            }`}
          >
            All ({requests.length})
          </button>
        </div>
      </div>

      <div className="bg-crm-surface border border-crm-border rounded-lg overflow-hidden flex-1">
        <table className="w-full text-left">
          <thead className="bg-crm-card text-crm-muted text-sm uppercase tracking-wider">
            <tr>
              <th className="px-6 py-4">Employee</th>
              <th className="px-6 py-4">Type</th>
              <th className="px-6 py-4">Duration</th>
              <th className="px-6 py-4">Reason</th>
              <th className="px-6 py-4 w-48">Comments</th>
              <th className="px-6 py-4">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-crm-border text-crm-text">
            {filteredRequests.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-4 text-center text-crm-muted">
                  {activeTab === 'PENDING' ? 'No pending leave approvals.' : 'No leave records found.'}
                </td>
              </tr>
            ) : (
              filteredRequests.map(req => (
                <tr key={req.id} className="hover:bg-crm-card/50 transition-colors">
                  <td className="px-6 py-4 font-medium">
                    {req.userName || (req.employee ? `${req.employee.firstName} ${req.employee.lastName}` : 'Unknown')}
                  </td>
                  <td className="px-6 py-4">{req.leaveType}</td>
                  <td className="px-6 py-4">{req.startDate} to {req.endDate}</td>
                  <td className="px-6 py-4 truncate max-w-xs">{req.reason}</td>
                  <td className="px-6 py-4">
                    {req.status === 'PENDING_MANAGER' || (req.status === 'PENDING_HR' && isHr) ? (
                      <input 
                        type="text" 
                        placeholder="Add comment..."
                        className="w-full bg-crm-surface border border-crm-border rounded px-2 py-1 text-sm focus:outline-none focus:border-crm-primary"
                        value={comments[req.id] || ''}
                        onChange={(e) => handleCommentChange(req.id, e.target.value)}
                      />
                    ) : (
                      <span className="text-sm text-crm-muted">{req.hrComment || req.managerComment || '-'}</span>
                    )}
                  </td>
                  <td className="px-6 py-4 space-x-2 whitespace-nowrap">
                    {req.status === 'PENDING_MANAGER' || (req.status === 'PENDING_HR' && isHr) ? (
                      <>
                        <button onClick={() => handleAction(req, true)} className="px-3 py-1 bg-green-500/20 text-green-500 rounded hover:bg-green-500/30 text-sm font-semibold transition-colors">Approve</button>
                        <button onClick={() => handleAction(req, false)} className="px-3 py-1 bg-red-500/20 text-red-500 rounded hover:bg-red-500/30 text-sm font-semibold transition-colors">Reject</button>
                      </>
                    ) : (
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                        req.status === 'APPROVED' ? 'bg-green-500/20 text-green-500' : 'bg-red-500/20 text-red-500'
                      }`}>
                        {req.status.replace('_', ' ')}
                      </span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
