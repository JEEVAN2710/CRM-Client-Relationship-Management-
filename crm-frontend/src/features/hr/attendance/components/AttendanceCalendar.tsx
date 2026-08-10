import React from 'react';
import { Attendance } from '../types/attendance.types';
import { motion, AnimatePresence } from 'framer-motion';
import clsx from 'clsx';
import { Clock } from 'lucide-react';

interface Props {
  records: Attendance[];
  month: number;
  year: number;
  settings?: import('../types/attendance.types').AttendanceSettings | null;
  onDateClick?: (dateStr: string) => void;
}

export const AttendanceCalendar: React.FC<Props> = ({ records, month, year, settings, onDateClick }) => {
  const getDaysInMonth = (m: number, y: number) => new Date(y, m, 0).getDate();
  const days = getDaysInMonth(month, year);
  const firstDayOfMonth = new Date(year, month - 1, 1).getDay();
  
  const daysArray = Array.from({ length: days }, (_, i) => i + 1);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const getDayData = (day: number) => {
    const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const record = records.find(r => r.date === dateStr);
    const currentDate = new Date(year, month - 1, day);
    const dayOfWeek = currentDate.getDay();
    
    let isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
    let isHoliday = false;
    let isHalfDay = false;
    let statusText = '';
    let themeClass = '';
    
    if (settings) {
      const holidayEntry = settings.holidays?.find(h => h.startsWith(dateStr));
      if (holidayEntry) {
        if (holidayEntry.includes('|HALF_DAY')) {
          isHalfDay = true;
        } else {
          isHoliday = true;
        }
        isWeekend = false;
      }
      if (isWeekend && settings.workingSaturdays?.includes(dateStr)) {
        isWeekend = false;
      }
    }

    const isFuture = currentDate > today;
    const isToday = currentDate.getTime() === today.getTime();

    if (record) {
      switch (record.status) {
        case 'PRESENT':
          statusText = 'Present';
          themeClass = 'bg-emerald-500/10 border-emerald-500/30 text-emerald-500 shadow-[inset_0_0_20px_rgba(16,185,129,0.05)]';
          break;
        case 'ABSENT':
          statusText = 'Absent';
          themeClass = 'bg-rose-500/10 border-rose-500/30 text-rose-500 shadow-[inset_0_0_20px_rgba(244,63,94,0.05)]';
          break;
        case 'HALF_DAY':
          statusText = 'Half Day';
          themeClass = 'bg-amber-500/10 border-amber-500/30 text-amber-500 shadow-[inset_0_0_20px_rgba(245,158,11,0.05)]';
          break;
        case 'ON_LEAVE':
          statusText = 'On Leave';
          themeClass = 'bg-indigo-500/10 border-indigo-500/30 text-indigo-400 shadow-[inset_0_0_20px_rgba(99,102,241,0.05)]';
          break;
        case 'LATE':
          statusText = 'Late';
          themeClass = 'bg-orange-500/10 border-orange-500/30 text-orange-500 shadow-[inset_0_0_20px_rgba(249,115,22,0.05)]';
          break;
        default:
          themeClass = 'bg-gray-800/50 border-gray-700/50 text-gray-400';
      }
    } else if (isHoliday) {
      statusText = 'Holiday';
      themeClass = 'bg-fuchsia-500/10 border-fuchsia-500/30 text-fuchsia-400 shadow-[inset_0_0_20px_rgba(217,70,239,0.05)]';
    } else if (isHalfDay) {
      statusText = 'Half Day';
      themeClass = 'bg-amber-500/10 border-amber-500/30 text-amber-500 shadow-[inset_0_0_20px_rgba(245,158,11,0.05)]';
    } else if (isWeekend) {
      statusText = 'Weekend';
      themeClass = 'bg-gray-900/40 border-gray-800/40 text-gray-600';
    } else if (!isFuture && !isToday) {
      statusText = 'Absent';
      themeClass = 'bg-rose-500/10 border-rose-500/30 text-rose-500 shadow-[inset_0_0_20px_rgba(244,63,94,0.05)]';
    } else {
      themeClass = 'bg-gray-800/20 border-gray-700/30 text-gray-300 hover:border-gray-500/50';
    }

    return { dateStr, record, statusText, themeClass, isToday, isFuture };
  };

  const formatTime = (isoString?: string) => {
    if (!isoString) return '--:--';
    return new Date(isoString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="w-full">
      {/* Calendar Header */}
      <div className="grid grid-cols-7 gap-3 mb-4">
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
      <div className="grid grid-cols-7 gap-3">
        {/* Empty slots for offset */}
        {Array.from({ length: firstDayOfMonth }).map((_, i) => (
          <div key={`empty-${i}`} className="min-h-[100px]" />
        ))}
        
        {/* Days */}
        {daysArray.map(day => {
          const { dateStr, record, statusText, themeClass, isToday, isFuture } = getDayData(day);
          
          return (
            <motion.div 
              key={day}
              whileHover={{ y: -4, scale: 1.02 }}
              onClick={() => onDateClick && onDateClick(dateStr)}
              className={clsx(
                "group relative border rounded-2xl min-h-[100px] flex flex-col p-3 transition-all duration-300 backdrop-blur-md cursor-pointer overflow-hidden",
                themeClass,
                isToday && "ring-2 ring-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.3)]"
              )}
            >
              <div className="flex justify-between items-start mb-auto relative z-10">
                <span className={clsx(
                  "text-lg font-bold transition-colors",
                  isToday ? "text-emerald-400" : ""
                )}>
                  {day}
                </span>
                
                {isToday && (
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                )}
              </div>

              {statusText && (
                <div className="text-[10px] font-extrabold uppercase tracking-wider mt-2 relative z-10">
                  {statusText}
                </div>
              )}

              {/* Hover Overlay with exact times (Glassmorphism Effect) */}
              {record && (record.checkInTime || record.checkOutTime) && (
                <div className="absolute inset-0 bg-gray-950/95 backdrop-blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 p-3 flex flex-col justify-center items-center z-20">
                  <Clock className="w-4 h-4 text-emerald-400 mb-2" />
                  <div className="w-full text-center space-y-1.5">
                    <div className="bg-gray-900 rounded border border-gray-800 p-1">
                      <p className="text-[8px] text-gray-500 font-bold uppercase">In</p>
                      <p className="text-[10px] text-gray-200 font-bold">{formatTime(record.checkInTime)}</p>
                    </div>
                    {record.checkOutTime && (
                      <div className="bg-gray-900 rounded border border-gray-800 p-1">
                        <p className="text-[8px] text-gray-500 font-bold uppercase">Out</p>
                        <p className="text-[10px] text-gray-200 font-bold">{formatTime(record.checkOutTime)}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Add Leave Hint for future dates */}
              {!record && isFuture && !statusText && (
                <div className="absolute inset-0 bg-emerald-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center z-20">
                  <span className="text-[9px] font-bold text-emerald-400 uppercase tracking-widest text-center px-2">Apply Leave</span>
                </div>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
