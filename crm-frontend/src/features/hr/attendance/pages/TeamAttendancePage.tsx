import React, { useState, useEffect } from 'react';
import { Users } from 'lucide-react';
import { getTeamAttendance, getSettings } from '../api/attendanceApi';
import { Attendance, AttendanceSettings } from '../types/attendance.types';
import { AttendanceStatusBadge } from '../components/AttendanceStatusBadge';

export const TeamAttendancePage: React.FC = () => {
  const [teamAttendance, setTeamAttendance] = useState<Attendance[]>([]);
  const [settings, setSettings] = useState<AttendanceSettings | null>(null);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    loadTeamAttendance(date);
    loadSettings();
  }, [date]);

  const loadTeamAttendance = async (selectedDate: string) => {
    try {
      const data = await getTeamAttendance(selectedDate);
      setTeamAttendance(data || []);
    } catch (error) {
      console.error('Failed to load team attendance', error);
    }
  };

  const loadSettings = async () => {
    try {
      const data = await getSettings();
      setSettings(data);
    } catch (error) {
      console.error('Failed to load settings', error);
    }
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-crm-text flex items-center">
          <Users className="w-6 h-6 mr-2" /> Team Attendance
        </h1>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="px-4 py-2 border border-crm-border rounded bg-crm-card text-crm-text focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div className="bg-crm-card border-crm-border rounded-lg shadow-sm overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 border-b border-crm-border text-gray-500">
              <th className="px-6 py-3 font-medium">Employee ID</th>
              <th className="px-6 py-3 font-medium">Status</th>
              <th className="px-6 py-3 font-medium">Check In</th>
              <th className="px-6 py-3 font-medium">Check Out</th>
              <th className="px-6 py-3 font-medium">Work Mode</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-crm-border text-crm-text">
            {teamAttendance.length > 0 ? (
              teamAttendance.map((record) => (
                <tr key={record.id} className="hover:bg-gray-50/50">
                  <td className="px-6 py-4">{record.userId}</td>
                  <td className="px-6 py-4"><AttendanceStatusBadge status={record.status} /></td>
                  <td className="px-6 py-4">{record.checkInTime || '-'}</td>
                  <td className="px-6 py-4">{record.checkOutTime || '-'}</td>
                  <td className="px-6 py-4 text-sm">{record.workMode}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                  No attendance records found for this date.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
