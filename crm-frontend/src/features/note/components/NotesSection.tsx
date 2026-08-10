import React, { useState, useEffect, useContext } from 'react';
import { api } from '../../../services/api';
import { Note } from '../types/note.types';
import { AuthContext } from '../../auth/context/AuthContext';
import { Pin, Send, Trash2, Edit2, Loader2, MessageSquare, Clock } from 'lucide-react';
import clsx from 'clsx';
import { motion, AnimatePresence } from 'framer-motion';

interface NotesSectionProps {
  entityType: string;
  entityId: string;
}

export const NotesSection: React.FC<NotesSectionProps> = ({ entityType, entityId }) => {
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [newNote, setNewNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [editNoteId, setEditNoteId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');

  const { currentUser } = useContext(AuthContext) || {};
  const currentUserId = currentUser?.id;

  const fetchNotes = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/api/notes/${entityType}/${entityId}`);
      const data = res.data?.data || res.data || [];
      setNotes(data);
    } catch (error) {
      console.error('Failed to load notes', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (entityId) fetchNotes();
  }, [entityId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNote.trim()) return;
    try {
      setSubmitting(true);
      const res = await api.post(`/api/notes/${entityType}/${entityId}`, {
        title: 'Note',
        content: newNote
      });
      const note = res.data?.data || res.data;
      setNotes([note, ...notes]);
      setNewNote('');
    } catch (error) {
      console.error('Failed to add note', error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await api.delete(`/api/notes/${id}`);
      setNotes(notes.filter(n => n.id !== id));
    } catch (error) {
      console.error('Failed to delete note', error);
    }
  };

  const handlePin = async (id: string, isPinned: boolean) => {
    try {
      await api.patch(`/api/notes/${id}/pin`, { isPinned: !isPinned });
      setNotes(notes.map(n => n.id === id ? { ...n, isPinned: !isPinned } : n)
        .sort((a, b) => Number(b.isPinned) - Number(a.isPinned)));
    } catch (error) {
      console.error('Failed to pin note', error);
    }
  };

  const handleEditSave = async (id: string) => {
    try {
      const res = await api.put(`/api/notes/${id}`, {
        title: 'Note',
        content: editContent
      });
      const updated = res.data?.data || res.data;
      setNotes(notes.map(n => n.id === id ? updated : n));
      setEditNoteId(null);
    } catch (error) {
      console.error('Failed to update note', error);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center p-8">
        <Loader2 className="w-6 h-6 animate-spin text-crm-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 mb-4">
        <MessageSquare className="w-5 h-5 text-crm-primary" />
        <h3 className="text-lg font-bold text-crm-text">Notes & Comments</h3>
      </div>

      <form onSubmit={handleSubmit} className="relative">
        <textarea maxLength={500}
          value={newNote}
          onChange={(e) => setNewNote(e.target.value)}
          placeholder="Add a new note..."
          className="w-full bg-crm-surface/50 border border-crm-border rounded-xl p-4 pr-14 text-sm text-crm-text placeholder:text-crm-muted focus:outline-none focus:border-crm-primary min-h-[100px] resize-none"
        />
        <button
          type="submit"
          disabled={!newNote.trim() || submitting}
          className="absolute right-3 bottom-3 p-2 bg-crm-primary hover:bg-crm-primary/80 disabled:opacity-50 text-white rounded-lg transition-colors"
        >
          {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
        </button>
      </form>

      <div className="space-y-4 max-h-[600px] overflow-y-auto custom-scrollbar pr-2">
        <AnimatePresence>
          {notes.map((note) => (
            <motion.div
              key={note.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className={clsx(
                "p-4 rounded-xl border relative group transition-all",
                note.isPinned 
                  ? "bg-amber-500/5 border-amber-500/30 shadow-[0_0_15px_rgba(245,158,11,0.05)]" 
                  : "bg-crm-surface/30 border-crm-border hover:border-crm-border/80"
              )}
            >
              <div className="flex justify-between items-start mb-2">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-crm-primary/20 flex items-center justify-center text-[10px] font-bold text-crm-primary uppercase">
                    {(note.createdBy || 'U').substring(0, 1)}
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold text-crm-muted">
                      {note.createdBy === String(currentUserId) ? 'You' : 'User'}
                    </p>
                    <p className="text-[9px] text-crm-border flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(note.createdAt).toLocaleString()}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => handlePin(note.id, note.isPinned)} className={clsx("p-1.5 rounded-lg hover:bg-crm-card transition-colors", note.isPinned ? "text-amber-400" : "text-crm-muted hover:text-crm-text")}>
                    <Pin className="w-3.5 h-3.5" />
                  </button>
                  {note.createdBy === String(currentUserId) && (
                    <>
                      <button onClick={() => { setEditNoteId(note.id); setEditContent(note.content); }} className="p-1.5 rounded-lg text-crm-muted hover:text-blue-400 hover:bg-crm-card transition-colors">
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => handleDelete(note.id)} className="p-1.5 rounded-lg text-crm-muted hover:text-red-400 hover:bg-crm-card transition-colors">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </>
                  )}
                </div>
              </div>

              {editNoteId === note.id ? (
                <div className="mt-2 space-y-2">
                  <textarea maxLength={500}
                    value={editContent}
                    onChange={(e) => setEditContent(e.target.value)}
                    className="w-full bg-crm-bg border border-crm-primary/50 rounded-lg p-2 text-sm text-crm-text focus:outline-none min-h-[80px]"
                  />
                  <div className="flex justify-end gap-2">
                    <button onClick={() => setEditNoteId(null)} className="px-3 py-1 text-xs text-crm-muted hover:text-crm-text">Cancel</button>
                    <button onClick={() => handleEditSave(note.id)} className="px-3 py-1 bg-crm-primary text-white text-xs font-bold rounded-lg hover:bg-crm-primary/80">Save</button>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-crm-text mt-2 whitespace-pre-wrap leading-relaxed">{note.content}</p>
              )}
            </motion.div>
          ))}
          {notes.length === 0 && (
            <div className="text-center p-8 border border-dashed border-crm-border rounded-xl bg-crm-surface/10">
              <MessageSquare className="w-8 h-8 text-crm-muted/50 mx-auto mb-3" />
              <p className="text-sm text-crm-muted font-medium">No notes yet. Be the first to comment!</p>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
