import React, { useState, useEffect } from 'react';
import { X, Calendar as CalendarIcon, Clock, Type, AlignLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Meeting, MeetingRequest, MeetingStatus, MeetingType } from '../types/meeting.types';

interface MeetingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (meeting: MeetingRequest, id?: string) => void;
  onDelete?: (id: string) => void;
  initialData?: Partial<Meeting> | null;
  initialStart?: Date;
  initialEnd?: Date;
}

export const MeetingModal: React.FC<MeetingModalProps> = ({ 
  isOpen, 
  onClose, 
  onSave, 
  onDelete,
  initialData,
  initialStart,
  initialEnd
}) => {
  const [formData, setFormData] = useState<MeetingRequest>({
    title: '',
    description: '',
    startTime: new Date().toISOString().slice(0, 16),
    endTime: new Date(Date.now() + 3600000).toISOString().slice(0, 16),
    status: 'SCHEDULED',
    meetingType: 'ONLINE_MEETING',
    participantIds: []
  });

  const formatLocalISO = (date: Date) => {
    return new Date(date.getTime() - (date.getTimezoneOffset() * 60000)).toISOString().slice(0, 16);
  };

  const [minStartTime, setMinStartTime] = useState<string>('');

  useEffect(() => {
    if (isOpen) {
      const nowStr = formatLocalISO(new Date());
      setMinStartTime(nowStr);

      if (initialData && initialData.id) {
        // Editing existing meeting
        setFormData({
          title: initialData.title || '',
          description: initialData.description || '',
          startTime: initialData.startTime ? formatLocalISO(new Date(initialData.startTime)) : nowStr,
          endTime: initialData.endTime ? formatLocalISO(new Date(initialData.endTime)) : formatLocalISO(new Date(Date.now() + 3600000)),
          status: initialData.status || 'SCHEDULED',
          meetingType: initialData.meetingType || 'ONLINE_MEETING',
          participantIds: initialData.participantIds || []
        });
      } else {
        // New meeting
        let start = initialStart ? new Date(initialStart) : new Date();
        let end = initialEnd ? new Date(initialEnd) : new Date(start.getTime() + 3600000);

        // If the selection is 24 hours or more (Month view day click or All Day slot),
        // adjust it to the current time + 1 hour duration so they don't get a 24-hour meeting.
        if (initialStart && initialEnd) {
          const diffMs = end.getTime() - start.getTime();
          if (diffMs >= 24 * 60 * 60 * 1000 || diffMs === 0) {
            const now = new Date();
            start.setHours(now.getHours());
            start.setMinutes(now.getMinutes());
            end = new Date(start.getTime() + 3600000);
          }
        }
        
        setFormData({
          title: '',
          description: '',
          startTime: formatLocalISO(start),
          endTime: formatLocalISO(end),
          status: 'SCHEDULED',
          meetingType: 'ONLINE_MEETING',
          participantIds: []
        });
      }
    }
  }, [isOpen, initialData, initialStart, initialEnd]);

  const handleStartTimeChange = (newStartTimeStr: string) => {
    const newStart = new Date(newStartTimeStr);
    const currentEnd = new Date(formData.endTime);
    
    // If the new start time is after the current end time, push the end time forward
    if (newStart >= currentEnd) {
      const newEnd = new Date(newStart.getTime() + 3600000); // Add 1 hour
      setFormData({ ...formData, startTime: newStartTimeStr, endTime: formatLocalISO(newEnd) });
    } else {
      setFormData({ ...formData, startTime: newStartTimeStr });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      ...formData,
      startTime: formData.startTime.length === 16 ? formData.startTime + ':00' : formData.startTime,
      endTime: formData.endTime.length === 16 ? formData.endTime + ':00' : formData.endTime
    };
    onSave(payload, initialData?.id);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="bg-crm-surface border border-crm-border rounded-xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col"
        >
          <div className="flex items-center justify-between p-4 border-b border-crm-border">
            <h2 className="text-lg font-bold text-crm-text flex items-center gap-2">
              <CalendarIcon className="w-5 h-5 text-crm-primary" />
              {initialData?.id ? 'Edit Meeting' : 'New Meeting'}
            </h2>
            <button onClick={onClose} className="text-crm-muted hover:text-crm-text p-1 rounded-lg hover:bg-crm-card transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>
          
          <form onSubmit={handleSubmit} className="p-4 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-crm-muted uppercase tracking-wider mb-1">Title</label>
              <div className="relative">
                <Type className="absolute left-3 top-2.5 w-4 h-4 text-crm-muted" />
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full bg-crm-card border border-crm-border rounded-lg pl-9 pr-3 py-2 text-sm text-crm-text focus:outline-none focus:border-crm-primary"
                  placeholder="Meeting Title"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-crm-muted uppercase tracking-wider mb-1">Start Time</label>
                <div className="relative">
                  <Clock className="absolute left-3 top-2.5 w-4 h-4 text-crm-muted" />
                  <input
                    type="datetime-local"
                    required
                    value={formData.startTime}
                    onChange={(e) => handleStartTimeChange(e.target.value)}
                    className="w-full bg-crm-card border border-crm-border rounded-lg pl-9 pr-3 py-2 text-sm text-crm-text focus:outline-none focus:border-crm-primary"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-crm-muted uppercase tracking-wider mb-1">End Time</label>
                <div className="relative">
                  <Clock className="absolute left-3 top-2.5 w-4 h-4 text-crm-muted" />
                  <input
                    type="datetime-local"
                    required
                    min={formData.startTime}
                    value={formData.endTime}
                    onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                    className="w-full bg-crm-card border border-crm-border rounded-lg pl-9 pr-3 py-2 text-sm text-crm-text focus:outline-none focus:border-crm-primary"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-crm-muted uppercase tracking-wider mb-1">Type</label>
                <select
                  value={formData.meetingType}
                  onChange={(e) => setFormData({ ...formData, meetingType: e.target.value as MeetingType })}
                  className="w-full bg-crm-card border border-crm-border rounded-lg px-3 py-2 text-sm text-crm-text focus:outline-none focus:border-crm-primary"
                >
                  <option value="ONLINE_MEETING">Online Meeting</option>
                  <option value="CALL">Call</option>
                  <option value="OFFICE_MEETING">Office Meeting</option>
                  <option value="DEMO">Demo</option>
                  <option value="FOLLOW_UP">Follow Up</option>
                  <option value="PRESENTATION">Presentation</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-crm-muted uppercase tracking-wider mb-1">Status</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value as MeetingStatus })}
                  className="w-full bg-crm-card border border-crm-border rounded-lg px-3 py-2 text-sm text-crm-text focus:outline-none focus:border-crm-primary"
                >
                  <option value="SCHEDULED">Scheduled</option>
                  <option value="COMPLETED">Completed</option>
                  <option value="RESCHEDULED">Rescheduled</option>
                  <option value="CANCELLED">Cancelled</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-crm-muted uppercase tracking-wider mb-1">Description</label>
              <div className="relative">
                <AlignLeft className="absolute left-3 top-2.5 w-4 h-4 text-crm-muted" />
                <textarea maxLength={500}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full bg-crm-card border border-crm-border rounded-lg pl-9 pr-3 py-2 text-sm text-crm-text focus:outline-none focus:border-crm-primary min-h-[80px] resize-none"
                  placeholder="Meeting notes or description..."
                />
              </div>
            </div>
            
            <div className="flex justify-between items-center pt-4 border-t border-crm-border mt-6">
              {initialData?.id ? (
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm('Are you sure you want to delete this meeting?')) {
                      onDelete?.(initialData.id!);
                    }
                  }}
                  className="px-4 py-2 text-sm font-semibold text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-colors"
                >
                  Delete Meeting
                </button>
              ) : <div></div>}
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-sm font-semibold text-crm-muted hover:text-crm-text transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-crm-primary hover:bg-crm-primary-hover text-white rounded-lg text-sm font-semibold shadow-lg shadow-crm-primary/20 transition-colors"
                >
                  {initialData?.id ? 'Save Changes' : 'Create Meeting'}
                </button>
              </div>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
