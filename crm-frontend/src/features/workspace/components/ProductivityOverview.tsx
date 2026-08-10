import React, { useState, useEffect } from 'react';
import { api } from '../../../services/api';
import { StickyNote, PinnedItem } from '../types/workspace.types';
import { Meeting } from '../../meeting/types/meeting.types';
import { Calendar as CalendarIcon, Pin, CheckSquare, Clock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const ProductivityOverview: React.FC = () => {
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [notes, setNotes] = useState<StickyNote[]>([]);
  const [pinned, setPinned] = useState<PinnedItem[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [meetRes, noteRes, pinRes] = await Promise.allSettled([
          api.get('/api/meetings?view=today'),
          api.get('/api/workspace/sticky-notes'),
          api.get('/api/workspace/pinned-items')
        ]);

        if (meetRes.status === 'fulfilled') {
            const data = meetRes.value.data?.data || meetRes.value.data?.content || meetRes.value.data || [];
            setMeetings(data.slice(0, 3));
        }
        if (noteRes.status === 'fulfilled') {
            const data = noteRes.value.data?.data || noteRes.value.data || [];
            setNotes(data.slice(0, 3));
        }
        if (pinRes.status === 'fulfilled') {
            const data = pinRes.value.data?.data || pinRes.value.data || [];
            setPinned(data.slice(0, 3));
        }
      } catch (err) {
        console.error('Error fetching productivity overview', err);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6 mt-6 border-t border-[#ffffff10]">
      {/* Today's Meetings */}
      <div 
        onClick={() => navigate('/calendar')}
        className="bg-crm-surface/50 border border-[#3b82f640] rounded-xl p-4 cursor-pointer hover:bg-crm-surface transition-colors"
      >
        <div className="flex items-center gap-2 mb-4">
          <CalendarIcon className="w-4 h-4 text-blue-400" />
          <h3 className="text-sm font-bold text-crm-text">Today's Meetings</h3>
        </div>
        <div className="space-y-3">
          {meetings.length === 0 ? (
            <p className="text-xs text-crm-muted">No meetings scheduled for today.</p>
          ) : (
            meetings.map(m => (
              <div key={m.id} className="flex flex-col gap-1">
                <p className="text-xs font-semibold text-crm-text truncate">{m.title}</p>
                <p className="text-[10px] text-crm-muted flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {new Date(m.startTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})} - {new Date(m.endTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                </p>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Sticky Notes */}
      <div 
        onClick={() => navigate('/workspace')}
        className="bg-crm-surface/50 border border-yellow-500/30 rounded-xl p-4 cursor-pointer hover:bg-crm-surface transition-colors"
      >
        <div className="flex items-center gap-2 mb-4">
          <CheckSquare className="w-4 h-4 text-yellow-400" />
          <h3 className="text-sm font-bold text-crm-text">Sticky Notes</h3>
        </div>
        <div className="flex gap-2 overflow-hidden">
          {notes.length === 0 ? (
            <p className="text-xs text-crm-muted">No sticky notes found.</p>
          ) : (
            notes.map(n => (
              <div key={n.id} className="w-20 h-20 bg-yellow-400/20 border border-yellow-500/50 rounded-lg p-2 text-yellow-100 flex flex-col flex-shrink-0">
                <p className="text-[9px] font-bold truncate">{n.title}</p>
                <p className="text-[8px] opacity-80 truncate">{n.content}</p>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Pinned Records */}
      <div 
        onClick={() => navigate('/workspace')}
        className="bg-crm-surface/50 border border-purple-500/30 rounded-xl p-4 cursor-pointer hover:bg-crm-surface transition-colors"
      >
        <div className="flex items-center gap-2 mb-4">
          <Pin className="w-4 h-4 text-purple-400" />
          <h3 className="text-sm font-bold text-crm-text">Pinned Records</h3>
        </div>
        <div className="space-y-2">
          {pinned.length === 0 ? (
            <p className="text-xs text-crm-muted">No pinned items.</p>
          ) : (
            pinned.map(p => (
              <div key={p.id} className="text-[10px] text-purple-100 bg-purple-500/20 px-2 py-1.5 rounded truncate">
                {p.entityType}: {p.entityId}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
