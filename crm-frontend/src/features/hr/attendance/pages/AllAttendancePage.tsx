import React, { useState, useEffect } from 'react';
import { Activity, UserCheck, UserX, Clock, Settings, Users, Calendar as CalendarIcon, List, ChevronLeft, ChevronRight, Download, FileText } from 'lucide-react';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { getAllAttendance, getSettings, getAllAttendanceMonthly } from '../api/attendanceApi';
import { Attendance, AttendanceSettings } from '../types/attendance.types';
import { AttendanceStatusBadge } from '../components/AttendanceStatusBadge';
import { AttendanceSettingsModal } from '../components/AttendanceSettingsModal';
import { GlobalAttendanceCalendar } from '../components/GlobalAttendanceCalendar';

export const AllAttendancePage: React.FC = () => {
  const [viewMode, setViewMode] = useState<'daily' | 'monthly'>('daily');
  const [records, setRecords] = useState<Attendance[]>([]);
  const [monthlyRecords, setMonthlyRecords] = useState<Attendance[]>([]);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [sortOption, setSortOption] = useState<'default' | 'status'>('default');
  
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth() + 1);
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settings, setSettings] = useState<AttendanceSettings | null>(null);

  useEffect(() => {
    loadSettings();
  }, []);

  useEffect(() => {
    if (viewMode === 'daily') {
      loadAllAttendance(date);
    } else {
      loadMonthlyAttendance(currentMonth, currentYear);
    }
  }, [viewMode, date, currentMonth, currentYear]);

  const loadSettings = async () => {
    try {
      const data = await getSettings();
      setSettings(data);
    } catch (error) {
      console.error('Failed to load settings', error);
    }
  };

  const loadAllAttendance = async (selectedDate: string) => {
    try {
      const data = await getAllAttendance(selectedDate);
      setRecords(data || []);
    } catch (error) {
      console.error('Failed to load global attendance', error);
    }
  };

  const loadMonthlyAttendance = async (m: number, y: number) => {
    try {
      const data = await getAllAttendanceMonthly(m, y);
      setMonthlyRecords(data || []);
    } catch (error) {
      console.error('Failed to load monthly attendance', error);
    }
  };

  const presentCount = records.filter(r => r.status === 'PRESENT').length;
  const absentCount = records.filter(r => r.status === 'ABSENT').length;
  const lateCount = records.filter(r => r.status === 'LATE').length;

  const StatCard = ({ title, count, icon: Icon, colorClass }: any) => (
    <div className="bg-gray-800/40 backdrop-blur-md border border-gray-700/50 rounded-xl p-6 flex items-center justify-between shadow-lg">
      <div>
        <p className="text-sm font-medium text-gray-400 mb-1">{title}</p>
        <p className="text-3xl font-bold text-gray-100">{count}</p>
      </div>
      <div className={`p-4 rounded-full ${colorClass}`}>
        <Icon className="w-6 h-6" />
      </div>
    </div>
  );

  const handlePrevMonth = () => {
    if (currentMonth === 1) {
      setCurrentMonth(12);
      setCurrentYear(prev => prev - 1);
    } else {
      setCurrentMonth(prev => prev - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 12) {
      setCurrentMonth(1);
      setCurrentYear(prev => prev + 1);
    } else {
      setCurrentMonth(prev => prev + 1);
    }
  };

  const handleDateChange = (offset: number) => {
    const current = new Date(date);
    current.setDate(current.getDate() + offset);
    setDate(current.toISOString().split('T')[0]);
  };

  const exportToExcel = () => {
    const dataToExport = viewMode === 'daily' ? records : monthlyRecords;
    if (dataToExport.length === 0) return;

    const exportData = dataToExport.map(record => {
      let hours = record.workingHours || 0;
      if (!hours && record.checkInTime && record.checkOutTime) {
        const diffMs = new Date(record.checkOutTime).getTime() - new Date(record.checkInTime).getTime();
        hours = diffMs / (1000 * 60 * 60);
      }

      return {
        'Employee': `${record.user?.firstName} ${record.user?.lastName}`,
        'Date': record.date,
        'Status': record.status,
        'Check In': record.checkInTime ? new Date(record.checkInTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : '-',
        'Check Out': record.checkOutTime ? new Date(record.checkOutTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : '-',
        'Total Hours': hours ? hours.toFixed(2) : '-',
        'Work Mode': record.workMode
      };
    });

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Attendance');
    XLSX.writeFile(workbook, `Attendance_${viewMode === 'daily' ? date : `${currentYear}-${currentMonth}`}.xlsx`);
  };

  const exportToPdf = () => {
    const dataToExport = viewMode === 'daily' ? records : monthlyRecords;
    if (dataToExport.length === 0) return;

    const doc = new jsPDF();
    
    doc.text(`Attendance Report - ${viewMode === 'daily' ? date : `${currentYear}-${currentMonth}`}`, 14, 15);
    
    const tableData = dataToExport.map(record => {
      let hours = record.workingHours || 0;
      if (!hours && record.checkInTime && record.checkOutTime) {
        const diffMs = new Date(record.checkOutTime).getTime() - new Date(record.checkInTime).getTime();
        hours = diffMs / (1000 * 60 * 60);
      }
      return [
        `${record.user?.firstName} ${record.user?.lastName}`,
        record.date,
        record.status,
        record.checkInTime ? new Date(record.checkInTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : '-',
        record.checkOutTime ? new Date(record.checkOutTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : '-',
        hours ? hours.toFixed(2) : '-',
        record.workMode
      ];
    });

    autoTable(doc, {
      head: [['Employee', 'Date', 'Status', 'Check In', 'Check Out', 'Total Hours', 'Mode']],
      body: tableData,
      startY: 25,
    });

    doc.save(`Attendance_${viewMode === 'daily' ? date : `${currentYear}-${currentMonth}`}.pdf`);
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-gray-100 flex items-center">
          <Activity className="w-6 h-6 mr-2" /> All User Attendance
        </h1>
        <div className="flex items-center space-x-4">
          <div className="flex bg-gray-800/60 backdrop-blur-md border border-gray-700/50 rounded-xl p-1 shadow-sm">
            <button
              onClick={() => setViewMode('daily')}
              className={`flex items-center px-4 py-2 rounded-lg transition-all duration-200 ${viewMode === 'daily' ? 'bg-gray-700/80 shadow-md text-blue-400 font-medium' : 'text-gray-400 hover:text-gray-200 hover:bg-gray-700/30'}`}
            >
              <List className="w-4 h-4 mr-2" /> Daily View
            </button>
            <button
              onClick={() => setViewMode('monthly')}
              className={`flex items-center px-4 py-2 rounded-lg transition-all duration-200 ${viewMode === 'monthly' ? 'bg-gray-700/80 shadow-md text-blue-400 font-medium' : 'text-gray-400 hover:text-gray-200 hover:bg-gray-700/30'}`}
            >
              <CalendarIcon className="w-4 h-4 mr-2" /> Monthly View
            </button>
          </div>

          <button 
            onClick={exportToExcel}
            className="flex items-center px-4 py-2.5 text-green-400 bg-green-500/10 border border-green-500/20 rounded-xl hover:bg-green-500/20 transition-all font-medium shadow-sm"
          >
            <Download className="w-4 h-4 mr-2" /> Excel
          </button>
          
          <button 
            onClick={exportToPdf}
            className="flex items-center px-4 py-2.5 text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl hover:bg-red-500/20 transition-all font-medium shadow-sm"
          >
            <FileText className="w-4 h-4 mr-2" /> PDF
          </button>

          <button 
            onClick={() => setSettingsOpen(true)}
            className="flex items-center px-5 py-2.5 text-gray-300 bg-gray-800/60 border border-gray-600 rounded-xl shadow-sm hover:bg-gray-700 hover:shadow transition-all font-medium"
          >
            <Settings className="w-4 h-4 mr-2" /> Settings
          </button>
        </div>
      </div>

      <AttendanceSettingsModal 
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        settings={settings}
        onSettingsUpdated={setSettings}
      />

      {viewMode === 'daily' ? (
        <>
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-gray-100">Daily Summary</h2>
            <div className="flex items-center space-x-2">
              <button 
                onClick={() => handleDateChange(-1)}
                className="p-2 bg-gray-800/60 border border-gray-600 hover:bg-gray-700 hover:border-gray-500 text-gray-300 rounded-lg shadow-sm transition-all"
              >
                <ChevronLeft className="w-5 h-5"/>
              </button>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="px-4 py-2 border border-gray-600 rounded-lg bg-gray-800/60 text-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm"
              />
              <button 
                onClick={() => handleDateChange(1)}
                className="p-2 bg-gray-800/60 border border-gray-600 hover:bg-gray-700 hover:border-gray-500 text-gray-300 rounded-lg shadow-sm transition-all"
              >
                <ChevronRight className="w-5 h-5"/>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <StatCard title="Present Today" count={presentCount} icon={UserCheck} colorClass="bg-green-500/20 text-green-400 border border-green-500/30" />
            <StatCard title="Absent Today" count={absentCount} icon={UserX} colorClass="bg-red-500/20 text-red-400 border border-red-500/30" />
            <StatCard title="Late Today" count={lateCount} icon={Clock} colorClass="bg-orange-500/20 text-orange-400 border border-orange-500/30" />
          </div>
          
          <div className="bg-gray-800/40 backdrop-blur-md border border-gray-700/50 rounded-xl shadow-xl overflow-hidden">
            <div className="flex justify-between items-center p-6 border-b border-gray-700/50 bg-gray-800/60">
              <h2 className="text-lg font-semibold text-gray-100 flex items-center">
                <Users className="w-5 h-5 mr-2 text-blue-400" /> Employee Attendance Directory
              </h2>
              <select
                value={sortOption}
                onChange={(e) => setSortOption(e.target.value as 'default' | 'status')}
                className="bg-gray-700 border border-gray-600 text-gray-200 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block px-3 py-1.5"
              >
                <option value="default">Default Sort</option>
                <option value="status">Sort by Status</option>
              </select>
            </div>
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-800/80 border-b border-gray-700/50 text-gray-400 uppercase tracking-wider text-xs">
                  <th className="px-6 py-4 font-medium">Employee</th>
                  <th className="px-6 py-4 font-medium">Status</th>
                  <th className="px-6 py-4 font-medium">Check In</th>
                  <th className="px-6 py-4 font-medium">Check Out</th>
                  <th className="px-6 py-4 font-medium">Total Time</th>
                  <th className="px-6 py-4 font-medium">Work Mode</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-700/50 text-gray-300">
                {records.length > 0 ? (
                  [...records].sort((a, b) => {
                    if (sortOption === 'status') {
                      const statusRank: Record<string, number> = { 'PRESENT': 1, 'LATE': 2, 'ABSENT': 3 };
                      const rankA = statusRank[a.status] || 99;
                      const rankB = statusRank[b.status] || 99;
                      return rankA - rankB;
                    }
                    return 0;
                  }).map((record) => (
                    <tr key={record.id} className="hover:bg-gray-700/30 transition-colors">
                      <td className="px-6 py-4 font-medium text-gray-200">{record.user?.firstName} {record.user?.lastName}</td>
                      <td className="px-6 py-4"><AttendanceStatusBadge status={record.status} /></td>
                      <td className="px-6 py-4">{record.checkInTime ? new Date(record.checkInTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : '-'}</td>
                      <td className="px-6 py-4">{record.checkOutTime ? new Date(record.checkOutTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : '-'}</td>
                      <td className="px-6 py-4">
                        {(() => {
                          let hours = record.workingHours || 0;
                          if (!hours && record.checkInTime && record.checkOutTime) {
                            const diffMs = new Date(record.checkOutTime).getTime() - new Date(record.checkInTime).getTime();
                            hours = diffMs / (1000 * 60 * 60);
                          }
                          if (!record.checkOutTime) return <span className="text-gray-500">-</span>;
                          
                          let colorClass = "text-green-400 font-semibold";
                          if (hours < 8.5) colorClass = "text-red-400 font-semibold";
                          else if (hours < 9) colorClass = "text-orange-400 font-semibold";
                          
                          return <span className={colorClass}>{hours.toFixed(2)} hrs</span>;
                        })()}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-400">{record.workMode}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="px-6 py-8 text-center text-gray-400">
                      No attendance records found for this date.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <GlobalAttendanceCalendar
          records={monthlyRecords}
          month={currentMonth}
          year={currentYear}
          settings={settings}
          onPrevMonth={handlePrevMonth}
          onNextMonth={handleNextMonth}
          onDayClick={(dateStr) => {
            setDate(dateStr);
            setViewMode('daily');
          }}
        />
      )}
    </div>
  );
};
