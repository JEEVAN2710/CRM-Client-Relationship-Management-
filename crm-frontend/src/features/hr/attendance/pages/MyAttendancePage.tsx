import React, { useState, useEffect } from 'react';
import { LogIn, LogOut, Clock, Calendar, Sparkles, AlertTriangle } from 'lucide-react';
import { checkIn, checkOut, getMyAttendance, getSettings } from '../api/attendanceApi';
import { Attendance, AttendanceSettings } from '../types/attendance.types';
import { AttendanceCalendar } from '../components/AttendanceCalendar';
import { leaveService, LeaveRequest } from '../../leave/services/leaveService';
import { websocketService } from '../../../../services/websocketService';
import toast from 'react-hot-toast';

export const MyAttendancePage: React.FC = () => {
  // Attendance State
  const [records, setRecords] = useState<Attendance[]>([]);
  const [settings, setSettings] = useState<AttendanceSettings | null>(null);
  const [workMode, setWorkMode] = useState<string>('OFFICE');
  const currentDate = new Date();
  const currentMonth = currentDate.getMonth() + 1;
  const currentYear = currentDate.getFullYear();
  const todayStr = currentDate.toISOString().split('T')[0];

  const todayRecord = records.find(r => r.date === todayStr);
  const isCheckedIn = todayRecord && !todayRecord.checkOutTime;

  // Leave State
  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
  const [balance, setBalance] = useState<{ paidLeaveBalance: number; unpaidLeaveTaken: number } | null>(null);
  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    leaveType: 'SICK_LEAVE',
    startDate: '',
    endDate: '',
    isHalfDay: false,
    reason: ''
  });

  useEffect(() => {
    loadAttendance();
    loadSettings();
    loadLeaves();

    const unsubscribe = websocketService.subscribe('/topic/hr-leave', () => {
      loadLeaves();
    });

    return () => {
      unsubscribe();
    };
  }, []);

  const loadSettings = async () => {
    try {
      const data = await getSettings();
      setSettings(data);
    } catch (error) {
      console.error('Failed to load settings', error);
    }
  };

  const loadAttendance = async () => {
    try {
      const data = await getMyAttendance(currentMonth, currentYear);
      setRecords(data || []);
    } catch (error) {
      console.error('Failed to load attendance', error);
    }
  };

  const handleCheckIn = async () => {
    try {
      await checkIn(workMode);
      loadAttendance();
    } catch (error) {
      console.error('Check in failed', error);
    }
  };

  const handleCheckOut = async () => {
    try {
      await checkOut();
      loadAttendance();
    } catch (error) {
      console.error('Check out failed', error);
    }
  };

  const loadLeaves = async () => {
    try {
      const res = await leaveService.getMyLeaves();
      const data = res.data?.data || res.data;
      const list = Array.isArray(data) ? data : [];
      setLeaves(list);

      // Compute client-side balance deduction as fail-safe (Base = 1.75)
      const daysTaken = list
        .filter((l: LeaveRequest) => l.status !== 'REJECTED' && (l as any).status !== 'CANCELLED')
        .reduce((sum: number, l: LeaveRequest) => {
          let d = 1;
          if (l.startDate && l.endDate) {
            const start = new Date(l.startDate);
            const end = new Date(l.endDate);
            const diffTime = Math.abs(end.getTime() - start.getTime());
            d = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
            if (l.isHalfDay) d = 0.5;
          }
          return sum + d;
        }, 0);

      const calculatedPaidBalance = Math.max(0, 1.75 - daysTaken);
      setBalance({ paidLeaveBalance: calculatedPaidBalance, unpaidLeaveTaken: 0 });
    } catch (err) {
      setBalance({ paidLeaveBalance: 1.75, unpaidLeaveTaken: 0 });
    }

    try {
      const res = await leaveService.getMyBalance();
      const data = res.data?.data || res.data;
      if (data && (typeof data.paidLeaveBalance === 'number' || data.paidLeaveBalance !== undefined)) {
        const val = Number(data.paidLeaveBalance);
        if (!isNaN(val)) {
          setBalance(prev => ({
            paidLeaveBalance: val,
            unpaidLeaveTaken: Number(data.unpaidLeaveTaken || 0)
          }));
        }
      }
    } catch (err) {
      // Keep calculated balance
    }
  };

  const isWorkingDay = (d: Date) => {
    const dateStr = d.toISOString().split('T')[0];
    const dayOfWeek = d.getDay();
    let isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

    if (settings) {
      if (settings.holidays?.some(h => h.startsWith(dateStr) && !h.includes('HALF_DAY'))) {
        return false;
      }
      if (isWeekend && settings.workingSaturdays?.includes(dateStr)) {
        isWeekend = false;
      }
    }
    return !isWeekend;
  };

  // Calculate requested leave duration for warning (only counting actual working days)
  let requestedDays = 0;
  if (formData.startDate && formData.endDate) {
    const start = new Date(formData.startDate);
    const end = new Date(formData.endDate);
    if (end >= start) {
      let curr = new Date(start);
      while (curr <= end) {
        if (isWorkingDay(curr)) {
          requestedDays++;
        }
        curr.setDate(curr.getDate() + 1);
      }
      if (formData.isHalfDay && requestedDays > 0) {
        requestedDays = 0.5;
      }
    }
  }

  const isUnpaidWarning = 
    balance && 
    (formData.leaveType === 'PAID_LEAVE' || formData.leaveType === 'SICK_LEAVE' || formData.leaveType === 'CASUAL_LEAVE') && 
    (balance.paidLeaveBalance < requestedDays);

  const handleApplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const start = new Date(formData.startDate);
    const end = new Date(formData.endDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (start < today) {
      toast.error('Start date cannot be in the past');
      return;
    }
    
    if (end < start) {
      toast.error('End date must be after or equal to start date');
      return;
    }

    if (requestedDays === 0) {
      toast.error('Leave cannot be applied purely on non-working days or weekends.');
      return;
    }

    try {
      await leaveService.applyLeave(formData);
      toast.success('Leave applied successfully');
      setIsApplyModalOpen(false);
      loadLeaves();
      setFormData({
        leaveType: 'SICK_LEAVE',
        startDate: '',
        endDate: '',
        isHalfDay: false,
        reason: ''
      });
    } catch (error) {
      toast.error('Failed to apply leave');
    }
  };

  // Compute Days Present and Absent for current month
  const getDaysInMonth = (month: number, year: number) => new Date(year, month, 0).getDate();
  const daysInCurrentMonth = getDaysInMonth(currentMonth, currentYear);
  const presentDays = records.filter(r => r.status === 'PRESENT').length;
  // Calculate past working days (excluding weekends/holidays if possible, but simplified here)
  const currentDayOfMonth = currentDate.getDate();
  const pastRecords = records.filter(r => {
    const rDate = parseInt(r.date.split('-')[2]);
    return rDate <= currentDayOfMonth;
  });
  const absentDays = pastRecords.filter(r => r.status === 'ABSENT').length;

  const handleDeleteLeave = async (id: string) => {
    if (!window.confirm('Are you sure you want to cancel and delete this leave request?')) return;
    try {
      await leaveService.deleteLeave(id);
      toast.success('Leave request deleted successfully');
      loadLeaves();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete leave request');
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto pb-20">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-100">My Time & Leave</h1>
        <button 
          onClick={() => setIsApplyModalOpen(true)}
          className="bg-emerald-600 text-white px-5 py-2.5 rounded-xl font-medium hover:bg-emerald-500 transition-colors shadow-lg shadow-emerald-600/20"
        >
          + Apply for Leave
        </button>
      </div>

      {/* Unified Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Check In/Out Widget */}
        <div className="col-span-1 md:col-span-2 bg-gray-800/40 backdrop-blur-md border border-gray-700/50 rounded-xl p-5 shadow-lg flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className={`p-4 rounded-full ${isCheckedIn ? 'bg-emerald-500/20 text-emerald-400' : 'bg-blue-500/20 text-blue-400'}`}>
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-gray-400 font-bold uppercase">Current Status</p>
              <p className="text-lg font-bold text-gray-100">
                {isCheckedIn ? 'Checked In' : 'Not Checked In'}
              </p>
              {todayRecord && todayRecord.checkInTime && (
                <p className="text-[10px] text-gray-500 mt-0.5">In at: {new Date(todayRecord.checkInTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
              )}
            </div>
          </div>
          
          <div className="flex items-center space-x-3">
            {!isCheckedIn && !todayRecord ? (
              <>
                <select 
                  value={workMode} 
                  onChange={e => setWorkMode(e.target.value)}
                  className="px-3 py-2 bg-gray-900/50 border border-gray-600 rounded-lg text-gray-300 focus:outline-none focus:border-blue-500 text-xs"
                >
                  <option value="OFFICE">Office</option>
                  <option value="REMOTE">Remote</option>
                </select>
                <button
                  onClick={handleCheckIn}
                  className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg shadow-md hover:from-blue-500 hover:to-indigo-500 transition-all font-medium flex items-center text-sm"
                >
                  <LogIn className="w-3.5 h-3.5 mr-1.5" /> Check In
                </button>
              </>
            ) : isCheckedIn ? (
              <button
                onClick={handleCheckOut}
                className="px-4 py-2 bg-gradient-to-r from-amber-500 to-orange-600 text-white rounded-lg shadow-md hover:from-amber-400 hover:to-orange-500 transition-all font-medium flex items-center text-sm"
              >
                <LogOut className="w-3.5 h-3.5 mr-1.5" /> Check Out
              </button>
            ) : (
              <span className="px-3 py-1.5 bg-gray-800/60 border border-gray-700 text-gray-400 rounded-lg font-medium text-xs">Shift Completed</span>
            )}
          </div>
        </div>

        {/* Present Days */}
        <div className="bg-gray-800/40 backdrop-blur-md border border-gray-700/50 rounded-xl p-5 shadow-lg">
          <p className="text-xs font-bold uppercase text-gray-400 mb-1">Days Present</p>
          <div className="text-2xl font-extrabold text-blue-400">{presentDays}</div>
          <p className="text-[10px] text-gray-500 mt-1">This month</p>
        </div>

        {/* Paid Leave Balance */}
        <div className="bg-gray-800/40 backdrop-blur-md border border-gray-700/50 rounded-xl p-5 shadow-lg relative overflow-hidden">
          <div className="flex items-center justify-between mb-1">
            <p className="text-xs font-bold uppercase text-gray-400">Paid Leaves</p>
            <Sparkles className="w-3.5 h-3.5 text-purple-400" />
          </div>
          <div className="text-2xl font-extrabold text-purple-400">{balance ? balance.paidLeaveBalance : 0}</div>
          <p className="text-[10px] text-gray-500 mt-1">Days available</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Attendance Calendar */}
        <div className="lg:col-span-2 bg-gray-800/40 backdrop-blur-md border border-gray-700/50 rounded-2xl shadow-xl overflow-hidden p-6 relative z-0">
          <h2 className="text-sm font-extrabold text-gray-100 mb-6 flex items-center gap-2">
            <Calendar className="w-4 h-4 text-emerald-500" /> 
            Attendance Calendar - {currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
          </h2>
          <AttendanceCalendar 
            records={records} 
            month={currentMonth} 
            year={currentYear} 
            settings={settings} 
            onDateClick={(dateStr) => {
              setFormData(prev => ({ ...prev, startDate: dateStr, endDate: dateStr }));
              setIsApplyModalOpen(true);
            }}
          />
        </div>

        {/* Leave Requests Table */}
        <div className="bg-gray-800/40 backdrop-blur-md border border-gray-700/50 rounded-2xl p-6 shadow-xl flex flex-col">
          <h2 className="text-sm font-extrabold text-gray-100 mb-4 flex items-center gap-2">
            <Calendar className="w-4 h-4 text-purple-400" /> Leave History
          </h2>
          
          <div className="flex-1 overflow-y-auto max-h-[500px] custom-scrollbar -mx-2 px-2 space-y-3">
            {leaves.length === 0 ? (
              <div className="text-center text-gray-500 py-8 text-sm">No leave requests found.</div>
            ) : (
              leaves.map(leave => (
                <div key={leave.id} className="p-3 rounded-xl bg-gray-900/50 border border-gray-700/50 relative group">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="text-sm font-bold text-gray-200 pr-6">{leave.leaveType.replace('_', ' ')}</p>
                      <p className="text-[10px] text-gray-400">{leave.startDate} to {leave.endDate}</p>
                    </div>
                    <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase border ${
                      leave.status === 'APPROVED' ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30' : 
                      leave.status === 'REJECTED' ? 'bg-red-500/15 text-red-400 border-red-500/30' : 'bg-amber-500/15 text-amber-400 border-amber-500/30'
                    }`}>
                      {leave.status.replace('_', ' ')}
                    </span>
                  </div>
                  {leave.isHalfDay && (
                    <span className="text-[10px] text-purple-400 bg-purple-400/10 px-1.5 py-0.5 rounded">Half Day</span>
                  )}
                  {leave.status !== 'APPROVED' && (
                    <button 
                      onClick={() => handleDeleteLeave(leave.id)}
                      className="absolute top-3 right-3 text-gray-500 hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100"
                      title="Cancel/Delete Request"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"></path><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {isApplyModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gray-800 border border-gray-700 p-6 rounded-2xl w-full max-w-md shadow-2xl">
            <h2 className="text-lg font-bold text-gray-100 mb-6">Apply for Leave</h2>
            
            {isUnpaidWarning && (
              <div className="mb-6 bg-red-500/10 border border-red-500/20 p-4 rounded-xl flex gap-3 items-start">
                <AlertTriangle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-bold text-red-400">Warning: Unpaid Leave</h4>
                  <p className="text-xs text-red-300/80 mt-1">
                    You do not have enough paid leave balance ({balance?.paidLeaveBalance} days available). This leave will be marked as unpaid and will affect your salary.
                  </p>
                </div>
              </div>
            )}

            <form onSubmit={handleApplySubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Leave Type</label>
                <select 
                  className="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-2.5 text-gray-200 focus:outline-none focus:border-emerald-500 text-sm"
                  value={formData.leaveType}
                  onChange={e => setFormData({...formData, leaveType: e.target.value})}
                >
                  <option value="SICK_LEAVE">Sick Leave</option>
                  <option value="CASUAL_LEAVE">Casual Leave</option>
                  <option value="PAID_LEAVE">Paid Leave</option>
                  <option value="UNPAID_LEAVE">Unpaid Leave</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Start Date</label>
                  <input 
                    type="date"
                    required
                    min={todayStr}
                    className="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-2.5 text-gray-200 focus:outline-none focus:border-emerald-500 text-sm"
                    value={formData.startDate}
                    onChange={e => {
                      const newStart = e.target.value;
                      setFormData(prev => ({
                        ...prev, 
                        startDate: newStart,
                        endDate: prev.endDate < newStart ? newStart : prev.endDate
                      }));
                    }}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase mb-1">End Date</label>
                  <input 
                    type="date"
                    required
                    min={formData.startDate || todayStr}
                    className="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-2.5 text-gray-200 focus:outline-none focus:border-emerald-500 text-sm"
                    value={formData.endDate}
                    onChange={e => setFormData({...formData, endDate: e.target.value})}
                  />
                </div>
              </div>
              <div className="flex items-center">
                <input 
                  type="checkbox"
                  id="halfDay"
                  className="mr-2 accent-emerald-500"
                  checked={formData.isHalfDay}
                  onChange={e => setFormData({...formData, isHalfDay: e.target.checked})}
                />
                <label htmlFor="halfDay" className="text-sm font-medium text-gray-300">Half Day</label>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Reason</label>
                <textarea maxLength={500} 
                  required
                  rows={3}
                  className="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-2.5 text-gray-200 focus:outline-none focus:border-emerald-500 text-sm resize-none"
                  placeholder="Reason for leave"
                  value={formData.reason}
                  onChange={e => setFormData({...formData, reason: e.target.value})}
                ></textarea>
              </div>
              <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-gray-700/50">
                <button 
                  type="button" 
                  onClick={() => setIsApplyModalOpen(false)}
                  className="px-5 py-2 text-sm font-bold text-gray-400 hover:text-gray-200 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="bg-emerald-600 text-white px-6 py-2 rounded-xl text-sm font-bold hover:bg-emerald-500 transition-colors shadow-lg shadow-emerald-600/20"
                >
                  Submit Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
