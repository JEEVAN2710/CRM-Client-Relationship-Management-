import React, { useState, useEffect } from 'react';
import { X, ChevronLeft, ChevronRight, Clock, Save } from 'lucide-react';
import { AttendanceSettings } from '../types/attendance.types';
import { updateSettings } from '../api/attendanceApi';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  settings: AttendanceSettings | null;
  onSettingsUpdated: (newSettings: AttendanceSettings) => void;
}

type DateConfigType = 'DEFAULT' | 'WORKING_DAY' | 'HOLIDAY' | 'HALF_DAY';

interface DateConfig {
  type: DateConfigType;
  startTime?: string;
  endTime?: string;
}

export const AttendanceSettingsModal: React.FC<Props> = ({ isOpen, onClose, settings, onSettingsUpdated }) => {
  const [formData, setFormData] = useState<Partial<AttendanceSettings>>({});
  
  // Calendar state
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth() + 1);
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  
  // Date configuration popover state
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [dateConfig, setDateConfig] = useState<DateConfig>({ type: 'WORKING_DAY' });

  useEffect(() => {
    if (settings) {
      setFormData(settings);
    }
  }, [settings]);

  if (!isOpen) return null;

  const handleChange = (field: keyof AttendanceSettings, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    try {
      const updated = await updateSettings(formData);
      onSettingsUpdated(updated);
      onClose();
    } catch (error) {
      console.error('Failed to update settings', error);
    }
  };

  const nextMonth = () => {
    if (currentMonth === 12) {
      setCurrentMonth(1);
      setCurrentYear(prev => prev + 1);
    } else {
      setCurrentMonth(prev => prev + 1);
    }
  };

  const prevMonth = () => {
    if (currentMonth === 1) {
      setCurrentMonth(12);
      setCurrentYear(prev => prev - 1);
    } else {
      setCurrentMonth(prev => prev - 1);
    }
  };

  const getDaysInMonth = (m: number, y: number) => new Date(y, m, 0).getDate();
  const firstDayOfMonth = new Date(currentYear, currentMonth - 1, 1).getDay(); // 0 = Sun
  const days = getDaysInMonth(currentMonth, currentYear);
  const daysArray = Array.from({ length: days }, (_, i) => i + 1);

  const parseConfig = (dateStr: string): DateConfig => {
    const isWorkingSat = (formData.workingSaturdays || []).includes(dateStr);
    if (isWorkingSat) return { type: 'WORKING_DAY' };

    const holidayEntry = (formData.holidays || []).find(h => h.startsWith(dateStr));
    if (holidayEntry) {
      const parts = holidayEntry.split('|');
      if (parts.length === 1) return { type: 'HOLIDAY' }; // Legacy/simple format
      return {
        type: parts[1] as DateConfigType,
        startTime: parts[2],
        endTime: parts[3]
      };
    }

    return { type: 'DEFAULT' };
  };

  const saveDateConfig = () => {
    if (!selectedDate) return;

    let newHolidays = [...(formData.holidays || [])].filter(h => !h.startsWith(selectedDate));
    let newWorkingSaturdays = [...(formData.workingSaturdays || [])].filter(h => h !== selectedDate);

    if (dateConfig.type === 'HOLIDAY') {
      newHolidays.push(`${selectedDate}|HOLIDAY`);
    } else if (dateConfig.type === 'HALF_DAY') {
      newHolidays.push(`${selectedDate}|HALF_DAY|${dateConfig.startTime || ''}|${dateConfig.endTime || ''}`);
    } else if (dateConfig.type === 'WORKING_DAY') {
      const selectedDateObj = new Date(selectedDate);
      if (selectedDateObj.getDay() === 0 || selectedDateObj.getDay() === 6) {
        newWorkingSaturdays.push(selectedDate);
      }
    }

    setFormData(prev => ({
      ...prev,
      holidays: newHolidays.sort(),
      workingSaturdays: newWorkingSaturdays.sort()
    }));
    
    setSelectedDate(null);
  };

  const openDateConfig = (day: number) => {
    const dateStr = `${currentYear}-${String(currentMonth).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    setSelectedDate(dateStr);
    setDateConfig(parseConfig(dateStr));
  };

  const getDayLabel = (day: number) => {
    const dateStr = `${currentYear}-${String(currentMonth).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const config = parseConfig(dateStr);
    const dayOfWeek = new Date(currentYear, currentMonth - 1, day).getDay();
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
    const isWorkingWeekend = (formData.workingSaturdays || []).includes(dateStr);

    if (config.type === 'HOLIDAY') return <span className="bg-purple-100 text-purple-700 px-1 rounded text-[10px] mt-1">Holiday</span>;
    if (config.type === 'HALF_DAY') return <span className="bg-orange-100 text-orange-700 px-1 rounded text-[10px] mt-1">Half Day</span>;
    if (isWorkingWeekend) return <span className="bg-green-100 text-green-700 px-1 rounded text-[10px] mt-1">Working</span>;
    if (isWeekend) return <span className="bg-gray-700/50 text-gray-400 px-1 rounded text-[10px] mt-1">Weekend</span>;
    return null;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      
      <div className="relative w-full max-w-5xl rounded-2xl shadow-[0_16px_64px_rgba(0,0,0,0.5)] border border-gray-700/50 bg-gray-900/80 backdrop-blur-2xl flex flex-col h-[90vh] overflow-hidden overflow-y-auto text-gray-100">
        
        <button onClick={onClose} className="absolute top-4 right-4 z-10 text-gray-400 hover:text-white bg-gray-700/50 hover:bg-gray-600 p-2 rounded-full transition-all shadow-sm">
          <X className="w-5 h-5" />
        </button>

        <div className="flex-1 overflow-y-auto p-6 flex flex-col md:flex-row gap-8 relative">
          
          {/* Global Timings Sidebar */}
          <div className="w-full md:w-1/4 space-y-6">
            <h3 className="text-lg font-bold text-white border-b border-gray-700/50 pb-2 flex items-center">
              <span className="w-2 h-6 bg-blue-500 rounded-full mr-2"></span>
              Default Timings
            </h3>
            <div className="space-y-4 p-5 bg-gray-800/40 rounded-xl border border-gray-700/50 shadow-sm">
              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1 uppercase tracking-wider">Start Time</label>
                <input type="time" value={formData.officeStartTime || ''} onChange={e => handleChange('officeStartTime', e.target.value)} className="w-full px-3 py-2 border border-gray-700 rounded-lg bg-gray-900/50 text-white text-sm focus:ring-2 focus:ring-blue-400 focus:outline-none transition-shadow" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1 uppercase tracking-wider">End Time</label>
                <input type="time" value={formData.officeEndTime || ''} onChange={e => handleChange('officeEndTime', e.target.value)} className="w-full px-3 py-2 border border-gray-700 rounded-lg bg-gray-900/50 text-white text-sm focus:ring-2 focus:ring-blue-400 focus:outline-none transition-shadow" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1 uppercase tracking-wider">Mark Late After</label>
                <input type="time" value={formData.lateAfterTime || ''} onChange={e => handleChange('lateAfterTime', e.target.value)} className="w-full px-3 py-2 border border-gray-700 rounded-lg bg-gray-900/50 text-white text-sm focus:ring-2 focus:ring-blue-400 focus:outline-none transition-shadow" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1 uppercase tracking-wider">Required Hours</label>
                <input type="number" step="0.5" value={formData.workingHoursRequired || ''} onChange={e => handleChange('workingHoursRequired', parseFloat(e.target.value))} className="w-full px-3 py-2 border border-gray-700 rounded-lg bg-gray-900/50 text-white text-sm focus:ring-2 focus:ring-blue-400 focus:outline-none transition-shadow" />
              </div>
            </div>
          </div>

          {/* Interactive Calendar */}
          <div className="w-full md:w-3/4 flex flex-col relative">
            <div className="flex justify-between items-center mb-4 bg-gray-800/40 p-4 rounded-xl border border-gray-700/50 shadow-sm">
              <h3 className="text-lg font-bold text-white flex items-center">
                Schedule Overrides
                <span className="ml-2 px-3 py-1 bg-blue-500/20 text-blue-400 border border-blue-500/30 rounded-full text-sm font-medium">
                  {new Date(currentYear, currentMonth - 1).toLocaleString('default', { month: 'long', year: 'numeric' })}
                </span>
              </h3>
              <div className="flex space-x-2">
                <button onClick={prevMonth} className="p-2 bg-gray-700/50 hover:bg-gray-600 text-gray-200 rounded-lg shadow-sm hover:shadow transition border border-gray-600/50"><ChevronLeft className="w-5 h-5"/></button>
                <button onClick={nextMonth} className="p-2 bg-gray-700/50 hover:bg-gray-600 text-gray-200 rounded-lg shadow-sm hover:shadow transition border border-gray-600/50"><ChevronRight className="w-5 h-5"/></button>
              </div>
            </div>
            
            <div className="grid grid-cols-7 gap-2 bg-gray-800/30 backdrop-blur-md border border-gray-700/50 p-3 rounded-xl shadow-inner flex-1 overflow-hidden">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day, idx) => (
                <div key={day} className={`text-center font-bold text-xs py-1 ${idx === 0 || idx === 6 ? 'text-gray-500' : 'text-gray-300'}`}>
                  {day}
                </div>
              ))}
              
              {/* Empty offset */}
              {Array.from({ length: firstDayOfMonth }).map((_, i) => (
                <div key={`empty-${i}`} className="p-2" />
              ))}
              
              {daysArray.map(day => (
                <div 
                  key={day} 
                  onClick={() => openDateConfig(day)}
                  className="border border-gray-700/50 p-2 min-h-[60px] rounded-lg flex flex-col items-center justify-start bg-gray-800/50 hover:bg-gray-700 hover:border-blue-400 hover:shadow-md cursor-pointer transition-all relative group overflow-hidden"
                >
                  <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-blue-500 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                  <span className="text-xs font-bold text-gray-300 mb-1 group-hover:text-blue-400 transition-colors">{day}</span>
                  {getDayLabel(day)}
                </div>
              ))}
            </div>

            {/* Date Config Popover/Modal */}
            {selectedDate && (
              <>
                <div className="absolute inset-0 bg-gray-900/10 backdrop-blur-[2px] rounded-lg z-10" onClick={() => setSelectedDate(null)} />
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 bg-gray-900/95 backdrop-blur-xl shadow-[0_8px_32px_rgba(0,0,0,0.5)] border border-gray-700/80 rounded-2xl z-20 p-6">
                  <h4 className="font-bold text-white mb-5 pb-2 border-b border-gray-700/50 flex items-center">
                    <span className="bg-blue-500/20 text-blue-400 p-1.5 rounded-lg mr-2"><Clock className="w-4 h-4" /></span>
                    Configure {selectedDate}
                  </h4>
                  
                  <div className="space-y-4 mb-6">
                    <label className="flex items-center space-x-3 text-sm font-medium text-gray-300 cursor-pointer group">
                      <div className="relative flex items-center justify-center">
                        <input type="radio" checked={dateConfig.type === 'DEFAULT'} onChange={() => setDateConfig({ type: 'DEFAULT' })} className="peer sr-only" />
                        <div className="w-5 h-5 border-2 border-gray-600 rounded-full peer-checked:border-gray-300 peer-checked:bg-gray-400 transition-all"></div>
                        <div className="absolute w-2 h-2 bg-white rounded-full opacity-0 peer-checked:opacity-100 transition-opacity"></div>
                      </div>
                      <span className="group-hover:text-white transition-colors">Default (Clear Overrides)</span>
                    </label>

                    <label className="flex items-center space-x-3 text-sm font-medium text-gray-300 cursor-pointer group">
                      <div className="relative flex items-center justify-center">
                        <input type="radio" checked={dateConfig.type === 'WORKING_DAY'} onChange={() => setDateConfig({ type: 'WORKING_DAY' })} className="peer sr-only" />
                        <div className="w-5 h-5 border-2 border-gray-600 rounded-full peer-checked:border-blue-500 peer-checked:bg-blue-500 transition-all"></div>
                        <div className="absolute w-2 h-2 bg-white rounded-full opacity-0 peer-checked:opacity-100 transition-opacity"></div>
                      </div>
                      <span className="group-hover:text-blue-400 transition-colors">Working Day</span>
                    </label>

                    <label className="flex items-center space-x-3 text-sm font-medium text-gray-300 cursor-pointer group">
                      <div className="relative flex items-center justify-center">
                        <input type="radio" checked={dateConfig.type === 'HOLIDAY'} onChange={() => setDateConfig({ type: 'HOLIDAY' })} className="peer sr-only" />
                        <div className="w-5 h-5 border-2 border-gray-600 rounded-full peer-checked:border-purple-500 peer-checked:bg-purple-500 transition-all"></div>
                        <div className="absolute w-2 h-2 bg-white rounded-full opacity-0 peer-checked:opacity-100 transition-opacity"></div>
                      </div>
                      <span className="group-hover:text-purple-400 transition-colors">Holiday / Day Off</span>
                    </label>

                    <label className="flex items-center space-x-3 text-sm font-medium text-gray-300 cursor-pointer group">
                      <div className="relative flex items-center justify-center">
                        <input type="radio" checked={dateConfig.type === 'HALF_DAY'} onChange={() => setDateConfig({ type: 'HALF_DAY', startTime: '09:00', endTime: '13:00' })} className="peer sr-only" />
                        <div className="w-5 h-5 border-2 border-gray-600 rounded-full peer-checked:border-orange-500 peer-checked:bg-orange-500 transition-all"></div>
                        <div className="absolute w-2 h-2 bg-white rounded-full opacity-0 peer-checked:opacity-100 transition-opacity"></div>
                      </div>
                      <span className="group-hover:text-orange-400 transition-colors">Half Day / Custom Hours</span>
                    </label>
                  </div>
                  
                  {dateConfig.type === 'HALF_DAY' && (
                    <div className="flex gap-3 mb-6 p-3 bg-gray-800/60 rounded-xl border border-gray-700/50">
                      <div className="flex-1">
                        <label className="block text-xs font-semibold text-gray-400 mb-1 uppercase tracking-wider">Start Time</label>
                        <input type="time" value={dateConfig.startTime || ''} onChange={e => setDateConfig({...dateConfig, startTime: e.target.value})} className="bg-gray-900/50 border border-gray-600 rounded-lg p-2 text-white text-sm w-full focus:ring-2 focus:ring-blue-400 focus:outline-none transition-shadow" />
                      </div>
                      <div className="flex-1">
                        <label className="block text-xs font-semibold text-gray-400 mb-1 uppercase tracking-wider">End Time</label>
                        <input type="time" value={dateConfig.endTime || ''} onChange={e => setDateConfig({...dateConfig, endTime: e.target.value})} className="bg-gray-900/50 border border-gray-600 rounded-lg p-2 text-white text-sm w-full focus:ring-2 focus:ring-blue-400 focus:outline-none transition-shadow" />
                      </div>
                    </div>
                  )}

                  <div className="flex justify-end space-x-3 pt-2">
                    <button onClick={() => setSelectedDate(null)} className="px-4 py-2 text-sm font-medium text-gray-300 bg-gray-800 border border-gray-600 rounded-lg hover:bg-gray-700 transition-all shadow-sm hover:shadow">
                      Cancel
                    </button>
                    <button onClick={saveDateConfig} className="px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5">
                      Apply Changes
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>

        </div>

        {/* Footer */}
        <div className="p-6 flex justify-end space-x-4">
          <button onClick={onClose} className="px-6 py-2.5 text-gray-300 bg-gray-800/60 border border-gray-600 rounded-xl shadow-sm hover:bg-gray-700 hover:shadow transition-all font-medium">
            Discard Changes
          </button>
          <button onClick={handleSave} className="px-6 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl shadow-md hover:shadow-lg hover:from-blue-700 hover:to-indigo-700 transition-all font-medium flex items-center transform hover:-translate-y-0.5">
            <Save className="w-4 h-4 mr-2" /> Save Configuration
          </button>
        </div>
      </div>
    </div>
  );
};
