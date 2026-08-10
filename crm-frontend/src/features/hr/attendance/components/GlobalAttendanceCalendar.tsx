import React from 'react';
import { Attendance, AttendanceSettings } from '../types/attendance.types';
import { ChevronLeft, ChevronRight, Users, UserCheck, UserX } from 'lucide-react';
import { motion } from 'framer-motion';
import clsx from 'clsx';

interface Props {
  records: Attendance[];
  month: number;
  year: number;
  settings?: AttendanceSettings | null;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onDayClick?: (dateStr: string) => void;
}

export const GlobalAttendanceCalendar: React.FC<Props> = ({ records, month, year, settings, onPrevMonth, onNextMonth, onDayClick }) => {
  const getDaysInMonth = (m: number, y: number) => new Date(y, m, 0).getDate();
  const days = getDaysInMonth(month, year);
  const firstDayOfMonth = new Date(year, month - 1, 1).getDay(); // 0 = Sun
  
  const daysArray = Array.from({ length: days }, (_, i) => i + 1);

  const getDayRecords = (day: number) => {
    const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return records.filter(r => r.date === dateStr);
  };

  const isSystemWeekend = (day: number) => {
    const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const dayOfWeek = new Date(year, month - 1, day).getDay();
    let isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

    if (settings) {
      const holidayEntry = settings.holidays?.find(h => h.startsWith(dateStr));
      if (holidayEntry) {
        isWeekend = false;
      }
      if (isWeekend && settings.workingSaturdays?.includes(dateStr)) {
        isWeekend = false;
      }
    }
    return isWeekend;
  };

  const isHolidayOrHalfDay = (day: number) => {
    const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    if (!settings) return null;
    const holidayEntry = settings.holidays?.find(h => h.startsWith(dateStr));
    if (holidayEntry) {
      if (holidayEntry.includes('|HALF_DAY')) return 'HALF_DAY';
      return 'HOLIDAY';
    }
    return null;
  };

  return (
    <div className="bg-gray-800/40 backdrop-blur-md border border-gray-700/50 rounded-2xl shadow-xl overflow-hidden flex flex-col relative z-0">
      {/* Calendar Header */}
      <div className="flex justify-between items-center p-6 border-b border-gray-700/50">
        <h3 className="text-xl font-bold text-gray-100 flex items-center">
          <Users className="w-5 h-5 mr-3 text-blue-400" />
          Company Attendance - {new Date(year, month - 1).toLocaleString('default', { month: 'long', year: 'numeric' })}
        </h3>
        <div className="flex space-x-2">
          <button onClick={onPrevMonth} className="p-2 bg-gray-900/50 border border-gray-700 hover:bg-gray-700 text-gray-300 rounded-xl shadow-sm transition-all"><ChevronLeft className="w-5 h-5"/></button>
          <button onClick={onNextMonth} className="p-2 bg-gray-900/50 border border-gray-700 hover:bg-gray-700 text-gray-300 rounded-xl shadow-sm transition-all"><ChevronRight className="w-5 h-5"/></button>
        </div>
      </div>

      {/* Calendar Grid Header */}
      <div className="grid grid-cols-7 gap-3 px-6 pt-6 pb-2">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day, idx) => (
          <div key={day} className={clsx(
            "text-center text-xs font-extrabold uppercase tracking-wider py-2 rounded-lg",
            idx === 0 || idx === 6 ? "text-gray-500" : "text-gray-400 bg-gray-800/30 border border-gray-700/30"
          )}>
            {day}
          </div>
        ))}
      </div>
      
      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-3 px-6 pb-6">
        {/* Empty offset */}
        {Array.from({ length: firstDayOfMonth }).map((_, i) => (
          <div key={`empty-${i}`} className="min-h-[100px]" />
        ))}
        
        {/* Days */}
        {daysArray.map(day => {
          const dayRecords = getDayRecords(day);
          const present = dayRecords.filter(r => r.status === 'PRESENT' || r.status === 'LATE');
          const absent = dayRecords.filter(r => r.status === 'ABSENT');
          const holidayType = isHolidayOrHalfDay(day);
          const weekend = isSystemWeekend(day);
          
          let themeClass = 'bg-gray-800/40 border-gray-700/50 text-gray-300 hover:border-gray-500/50';
          if (weekend) themeClass = 'bg-gray-900/60 border-gray-800/50 text-gray-600';
          if (holidayType === 'HOLIDAY') themeClass = 'bg-fuchsia-500/10 border-fuchsia-500/30 text-fuchsia-400 shadow-[inset_0_0_20px_rgba(217,70,239,0.05)]';
          if (holidayType === 'HALF_DAY') themeClass = 'bg-amber-500/10 border-amber-500/30 text-amber-500 shadow-[inset_0_0_20px_rgba(245,158,11,0.05)]';
          
          const total = present.length + absent.length;
          const hasRecords = total > 0 && !holidayType && !weekend;
          const presentPct = hasRecords ? (present.length / total) * 100 : 0;
          const absentPct = hasRecords ? (absent.length / total) * 100 : 0;

          return (
            <motion.div 
              key={day} 
              whileHover={{ y: -4, scale: 1.02 }}
              onClick={() => onDayClick && onDayClick(`${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`)}
              className={clsx(
                "group relative border rounded-2xl min-h-[100px] flex flex-col p-3 transition-all duration-300 backdrop-blur-md cursor-pointer overflow-hidden",
                themeClass
              )}
            >
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-blue-500/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
              
              <div className="flex justify-between items-start mb-auto relative z-10">
                <span className="text-lg font-bold">{day}</span>
                {holidayType === 'HOLIDAY' && <span className="text-[9px] bg-fuchsia-500/20 text-fuchsia-400 px-1.5 py-0.5 rounded font-bold uppercase tracking-wider">Holiday</span>}
                {holidayType === 'HALF_DAY' && <span className="text-[9px] bg-amber-500/20 text-amber-400 px-1.5 py-0.5 rounded font-bold uppercase tracking-wider">Half Day</span>}
              </div>
              
              {/* Summary Badges with Glassmorphism overlay on hover */}
              {dayRecords.length > 0 && (
                <div className="mt-auto space-y-1.5 relative z-10">
                  {present.length > 0 && (
                    <div className="flex items-center justify-between font-bold text-emerald-500/80 group-hover:text-emerald-400 transition-colors bg-emerald-500/10 rounded px-1.5 py-0.5">
                      <span className="flex items-center text-[10px] uppercase tracking-wider"><UserCheck className="w-3 h-3 mr-1"/> IN</span>
                      <span className="text-xs">{present.length}</span>
                    </div>
                  )}
                  {absent.length > 0 && (
                    <div className="flex items-center justify-between font-bold text-rose-500/80 group-hover:text-rose-400 transition-colors bg-rose-500/10 rounded px-1.5 py-0.5">
                      <span className="flex items-center text-[10px] uppercase tracking-wider"><UserX className="w-3 h-3 mr-1"/> OUT</span>
                      <span className="text-xs">{absent.length}</span>
                    </div>
                  )}
                </div>
              )}

              {/* View Details Hint */}
              <div className="absolute inset-0 bg-blue-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center z-20 pointer-events-none">
                <span className="text-[9px] font-bold text-blue-400 uppercase tracking-widest text-center px-2 mt-8">View Day</span>
              </div>
              
              {/* Premium Ratio Bar */}
              {hasRecords && (
                <div className="absolute bottom-0 left-0 right-0 h-1 flex opacity-80">
                  <div style={{ width: `${presentPct}%` }} className="bg-emerald-500 h-full shadow-[0_0_8px_rgba(16,185,129,0.8)]"></div>
                  <div style={{ width: `${absentPct}%` }} className="bg-rose-500 h-full shadow-[0_0_8px_rgba(244,63,94,0.8)]"></div>
                </div>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
