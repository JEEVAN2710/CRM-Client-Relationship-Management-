import React, { useState, useEffect } from 'react';
import { Activity, UserCheck, UserX, Clock, Settings } from 'lucide-react';
import { getAllAttendance, getSettings } from '../api/attendanceApi';
import { Attendance, AttendanceSettings } from '../types/attendance.types';
import { AttendanceSettingsModal } from '../components/AttendanceSettingsModal';

export const HrAttendanceDashboard: React.FC = () => {
  const [records, setRecords] = useState<Attendance[]>([]);
  const date = new Date().toISOString().split('T')[0];

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settings, setSettings] = useState<AttendanceSettings | null>(null);

  useEffect(() => {
    loadAllAttendance();
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const data = await getSettings();
      setSettings(data);
    } catch (error) {
      console.error('Failed to load settings', error);
    }
  };

  const loadAllAttendance = async () => {
    try {
      const data = await getAllAttendance(date);
      setRecords(data || []);
    } catch (error) {
      console.error('Failed to load global attendance', error);
    }
  };

  const presentCount = records.filter(r => r.status === 'PRESENT').length;
  const absentCount = records.filter(r => r.status === 'ABSENT').length;
  const lateCount = records.filter(r => r.status === 'LATE').length;

  const StatCard = ({ title, count, icon: Icon, colorClass }: any) => (
    <div className="bg-crm-card border-crm-border rounded-lg p-6 flex items-center justify-between shadow-sm">
      <div>
        <p className="text-sm font-medium text-gray-500 mb-1">{title}</p>
        <p className="text-3xl font-bold text-crm-text">{count}</p>
      </div>
      <div className={`p-4 rounded-full ${colorClass}`}>
        <Icon className="w-6 h-6" />
      </div>
    </div>
  );

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-crm-text flex items-center">
          <Activity className="w-6 h-6 mr-2" /> HR Attendance Dashboard
        </h1>
        <button 
          onClick={() => setSettingsOpen(true)}
          className="flex items-center px-4 py-2 text-gray-600 bg-gray-100 rounded hover:bg-gray-200 transition"
        >
          <Settings className="w-4 h-4 mr-2" /> Settings
        </button>
      </div>

      <AttendanceSettingsModal 
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        settings={settings}
        onSettingsUpdated={setSettings}
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <StatCard 
          title="Present Today" 
          count={presentCount} 
          icon={UserCheck} 
          colorClass="bg-green-100 text-green-600" 
        />
        <StatCard 
          title="Absent Today" 
          count={absentCount} 
          icon={UserX} 
          colorClass="bg-red-100 text-red-600" 
        />
        <StatCard 
          title="Late Today" 
          count={lateCount} 
          icon={Clock} 
          colorClass="bg-orange-100 text-orange-600" 
        />
      </div>
      
      <div className="bg-crm-card border-crm-border rounded-lg p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-crm-text mb-4">Recent Activity</h2>
        <p className="text-gray-500 text-sm">Dashboard overview for {date}</p>
      </div>
    </div>
  );
};
