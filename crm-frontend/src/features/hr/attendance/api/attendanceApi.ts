import api from '../../../../services/api';
import { Attendance, AttendanceSettings } from '../types/attendance.types';

const API_BASE_URL = '/api/hr/attendance';

export const checkIn = async (workMode: string) => {
  const response = await api.post(`${API_BASE_URL}/check-in`, { workMode });
  return response.data.data;
};

export const checkOut = async () => {
  const response = await api.post(`${API_BASE_URL}/check-out`);
  return response.data.data;
};

const mapBackendAttendance = (data: any): Attendance => {
  let parsedDate = data.attendanceDate;
  if (Array.isArray(parsedDate)) {
    parsedDate = `${parsedDate[0]}-${String(parsedDate[1]).padStart(2, '0')}-${String(parsedDate[2]).padStart(2, '0')}`;
  }

  return {
    id: data.id,
    userId: data.employeeId,
    user: data.employeeName ? {
      firstName: data.employeeName.split(' ')[0] || '',
      lastName: data.employeeName.split(' ').slice(1).join(' ') || ''
    } : undefined,
    date: parsedDate,
    checkInTime: data.checkInTime,
    checkOutTime: data.checkOutTime,
    status: data.status,
    workMode: data.workMode,
    workingHours: data.workingHours,
    lateMinutes: data.lateMinutes,
    remarks: data.remarks
  };
};

export const getMyAttendance = async (month: number, year: number): Promise<Attendance[]> => {
  const startDate = `${year}-${String(month).padStart(2, '0')}-01`;
  const endDate = new Date(year, month, 0).toISOString().split('T')[0];
  const response = await api.get(`${API_BASE_URL}/my`, { params: { startDate, endDate } });
  return (response.data.data || []).map(mapBackendAttendance);
};

export const getTeamAttendance = async (date: string): Promise<Attendance[]> => {
  const response = await api.get(`${API_BASE_URL}/team`, { params: { date } });
  return (response.data.data || []).map(mapBackendAttendance);
};

export const getAllAttendance = async (date: string): Promise<Attendance[]> => {
  const response = await api.get(`${API_BASE_URL}/all`, { params: { date } });
  return (response.data.data || []).map(mapBackendAttendance);
};

export const getAllAttendanceMonthly = async (month: number, year: number): Promise<Attendance[]> => {
  const response = await api.get(`${API_BASE_URL}/all/monthly`, { params: { month, year } });
  return (response.data.data || []).map(mapBackendAttendance);
};

export const getSettings = async (): Promise<AttendanceSettings> => {
  try {
    const response = await api.get(`${API_BASE_URL}/settings`);
    return response.data.data;
  } catch (error) {
    // Fallback if backend doesn't have it initialized
    return {
      id: 'default',
      officeStartTime: '09:30:00',
      officeEndTime: '18:30:00',
      workingHoursRequired: 9,
      lateAfterTime: '09:45:00',
      workingDays: ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY'],
      holidays: [],
      workingSaturdays: []
    } as any;
  }
};

export const updateSettings = async (settings: Partial<AttendanceSettings>): Promise<AttendanceSettings> => {
  const response = await api.put(`${API_BASE_URL}/settings`, settings);
  return response.data.data;
};
