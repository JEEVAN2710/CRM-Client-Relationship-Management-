import React, { useState, useEffect, useContext } from 'react';
import { api } from '../../../services/api';
import { Meeting, MeetingRequest } from '../types/meeting.types';
import { Calendar as CalendarIcon, Plus, Loader2, ChevronLeft, ChevronRight, Clock, Video, Users, CheckCircle2 } from 'lucide-react';
import { AuthContext } from '../../auth/context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { MeetingModal } from '../components/MeetingModal';
import clsx from 'clsx';
import moment from 'moment';

export const CalendarPage: React.FC = () => {
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth());
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedMeeting, setSelectedMeeting] = useState<Partial<Meeting> | null>(null);
  const [selectedStart, setSelectedStart] = useState<Date | undefined>(undefined);
  const [selectedEnd, setSelectedEnd] = useState<Date | undefined>(undefined);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [meetingsRes, tasksRes] = await Promise.all([
        api.get('/api/meetings').catch(() => ({ data: { data: [] } })),
        api.get('/api/tasks/my?size=100').catch(() => ({ data: { data: { content: [] } } }))
      ]);
      const mData = meetingsRes.data?.data || meetingsRes.data?.content || meetingsRes.data || [];
      const tData = tasksRes.data?.data?.content || tasksRes.data?.content || tasksRes.data?.data || [];
      setMeetings(mData);
      setTasks(tData);
    } catch (error) {
      console.error('Failed to fetch calendar data', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveMeeting = async (meetingReq: MeetingRequest, id?: string) => {
    try {
      if (id) {
        await api.put(`/api/meetings/${id}`, meetingReq);
      } else {
        await api.post('/api/meetings', meetingReq);
      }
      fetchData();
      setIsModalOpen(false);
    } catch (error) {
      console.error('Failed to save meeting', error);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(y => y - 1);
    } else {
      setCurrentMonth(m => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(y => y + 1);
    } else {
      setCurrentMonth(m => m + 1);
    }
  };

  const handleToday = () => {
    setCurrentMonth(new Date().getMonth());
    setCurrentYear(new Date().getFullYear());
  };

  const getDaysInMonth = (m: number, y: number) => new Date(y, m + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay();
  const daysArray = Array.from({ length: getDaysInMonth(currentMonth, currentYear) }, (_, i) => i + 1);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const getDayEvents = (day: number) => {
    const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    
    const dayMeetings = meetings.filter(m => m.startTime.startsWith(dateStr));
    const dayTasks = tasks.filter(t => (t.dueDate || '').startsWith(dateStr) || (t.startDate || '').startsWith(dateStr));
    
    return { dayMeetings, dayTasks, dateStr };
  };

  const EventPill = ({ title, type, status, time, onClick, description }: any) => {
    let theme = '';
    let Icon = null;
    if (type === 'MEETING') {
      theme = 'bg-purple-500/15 border-purple-500/30 text-purple-300 hover:bg-purple-500/30 shadow-[0_0_10px_rgba(168,85,247,0.1)]';
      Icon = Video;
    } else if (type === 'TASK') {
      if (status === 'COMPLETED') {
        theme = 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/30 line-through opacity-70 shadow-[0_0_10px_rgba(16,185,129,0.1)]';
        Icon = CheckCircle2;
      } else {
        theme = 'bg-blue-500/15 border-blue-500/30 text-blue-300 hover:bg-blue-500/30 shadow-[0_0_10px_rgba(59,130,246,0.1)]';
        Icon = CheckCircle2;
      }
    }

    return (
      <div 
        onClick={(e) => { e.stopPropagation(); onClick(); }}
        className={clsx(
          "group relative flex flex-col px-2 py-1 rounded-md border text-[10px] font-semibold cursor-pointer transition-all duration-200 w-full overflow-visible",
          theme
        )}
      >
        <div className="flex justify-between items-center z-10 truncate w-full">
          <span className="truncate flex items-center gap-1">
            <Icon className="w-3 h-3 shrink-0" />
            <span className="truncate">{title}</span>
          </span>
          {time && <span className="opacity-70 shrink-0 ml-1">{time}</span>}
        </div>
        
        {/* Hover Popover */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-[110%] hidden group-hover:flex flex-col min-w-[200px] max-w-[250px] bg-gray-900/95 backdrop-blur-xl border border-gray-700 shadow-2xl z-50 p-3 rounded-xl pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity">
          <h4 className={clsx("font-bold text-sm mb-1", type === 'MEETING' ? 'text-purple-400' : 'text-blue-400')}>{title}</h4>
          {time && <p className="text-[10px] text-gray-400 font-mono mb-2 flex items-center gap-1"><Clock className="w-3 h-3"/> {time}</p>}
          <p className="text-xs text-gray-300 whitespace-pre-wrap">{description || 'No description'}</p>
        </div>
      </div>
    );
  };

  const handleDeleteMeeting = async (id: string) => {
    try {
      await api.delete(`/api/meetings/${id}`);
      fetchData();
      setIsModalOpen(false);
    } catch (error) {
      console.error('Failed to delete meeting', error);
    }
  };

  return (
    <div className="space-y-6 pb-20">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-100 flex items-center gap-3">
            <CalendarIcon className="w-7 h-7 text-purple-500" />
            Calendar & Meetings
          </h1>
          <p className="text-sm text-gray-400 mt-1">Manage your schedule, demos, and follow-ups in a unified view.</p>
        </div>
        <button onClick={() => {
          setSelectedMeeting(null);
          setSelectedStart(new Date());
          setSelectedEnd(new Date(Date.now() + 3600000));
          setIsModalOpen(true);
        }} className="flex items-center gap-2 px-5 py-2.5 bg-purple-600 hover:bg-purple-500 text-white rounded-xl font-bold transition-all shadow-lg shadow-purple-600/20">
          <Plus className="w-4 h-4" />
          New Meeting
        </button>
      </div>

      {/* Custom Glassmorphic Calendar */}
      <div className="bg-gray-800/40 backdrop-blur-md border border-gray-700/50 rounded-2xl shadow-xl overflow-hidden flex flex-col relative min-h-[700px]">
        
        {loading && (
          <div className="absolute inset-0 bg-gray-950/50 backdrop-blur-sm z-50 flex items-center justify-center">
            <Loader2 className="w-10 h-10 animate-spin text-purple-500" />
          </div>
        )}

        {/* Toolbar */}
        <div className="flex justify-between items-center p-6 border-b border-gray-700/50">
          <h3 className="text-xl font-bold text-gray-100 flex items-center">
            {moment(new Date(currentYear, currentMonth)).format('MMMM YYYY')}
          </h3>
          <div className="flex items-center space-x-2">
            <button onClick={handlePrevMonth} className="p-2 bg-gray-900/50 border border-gray-700 hover:bg-gray-700 text-gray-300 rounded-xl shadow-sm transition-all"><ChevronLeft className="w-5 h-5"/></button>
            <button onClick={handleToday} className="px-4 py-2 bg-gray-900/50 border border-gray-700 hover:bg-gray-700 text-gray-300 rounded-xl shadow-sm transition-all text-sm font-bold">Today</button>
            <button onClick={handleNextMonth} className="p-2 bg-gray-900/50 border border-gray-700 hover:bg-gray-700 text-gray-300 rounded-xl shadow-sm transition-all"><ChevronRight className="w-5 h-5"/></button>
          </div>
        </div>

        {/* Weekday Headers */}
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
        <div className="grid grid-cols-7 gap-3 px-6 pb-6 flex-1">
          {/* Empty offset */}
          {Array.from({ length: firstDayOfMonth }).map((_, i) => (
            <div key={`empty-${i}`} className="min-h-[120px] bg-gray-900/10 rounded-2xl border border-gray-800/20" />
          ))}

          {/* Days */}
          {daysArray.map(day => {
            const { dayMeetings, dayTasks, dateStr } = getDayEvents(day);
            const isToday = currentMonth === today.getMonth() && currentYear === today.getFullYear() && day === today.getDate();
            const isPast = new Date(currentYear, currentMonth, day) < today;

            return (
              <motion.div 
                key={day}
                whileHover={{ scale: 1.01 }}
                onClick={() => {
                  if (isPast) return;
                  const st = new Date(currentYear, currentMonth, day, 10, 0); // 10 AM default
                  const ed = new Date(currentYear, currentMonth, day, 11, 0); // 11 AM default
                  setSelectedMeeting(null);
                  setSelectedStart(st);
                  setSelectedEnd(ed);
                  setIsModalOpen(true);
                }}
                className={clsx(
                  "group relative border rounded-2xl min-h-[140px] flex flex-col p-2 transition-all duration-300 backdrop-blur-md overflow-visible cursor-pointer",
                  isToday 
                    ? "bg-purple-500/10 border-purple-500/40 shadow-[inset_0_0_20px_rgba(168,85,247,0.1)]"
                    : "bg-gray-800/20 border-gray-700/30 hover:bg-gray-800/40 hover:border-gray-500/50"
                )}
              >
                <div className="flex justify-between items-start mb-2">
                  <span className={clsx(
                    "text-sm font-bold w-7 h-7 flex items-center justify-center rounded-full transition-colors",
                    isToday ? "bg-purple-500 text-white" : "text-gray-400 group-hover:text-gray-200"
                  )}>
                    {day}
                  </span>
                </div>

                <div className="flex flex-col gap-1.5 overflow-visible">
                  {dayMeetings.map(m => (
                    <EventPill 
                      key={`m-${m.id}`}
                      type="MEETING"
                      title={m.title}
                      time={moment(m.startTime).format('h:mm A')}
                      description={m.description}
                      onClick={() => {
                        setSelectedMeeting(m);
                        setSelectedStart(undefined);
                        setSelectedEnd(undefined);
                        setIsModalOpen(true);
                      }}
                    />
                  ))}
                  {dayTasks.map(t => (
                    <EventPill 
                      key={`t-${t.id}`}
                      type="TASK"
                      title={t.title}
                      status={t.status}
                      description={t.description}
                      onClick={() => {
                        // Task edit not supported directly from Calendar yet, just prevent event bubbling
                      }}
                    />
                  ))}
                </div>

                {/* Empty State Add Hint */}
                {!isPast && dayMeetings.length === 0 && dayTasks.length === 0 && (
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                    <span className="text-[10px] font-bold text-purple-400 uppercase tracking-wider bg-purple-500/10 px-2 py-1 rounded-md">
                      + Add Meeting
                    </span>
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>

      <MeetingModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveMeeting}
        onDelete={handleDeleteMeeting}
        initialData={selectedMeeting}
        initialStart={selectedStart}
        initialEnd={selectedEnd}
      />
    </div>
  );
};
