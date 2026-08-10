import React, { useState, useEffect, useRef } from 'react';
import { api } from '../../../services/api';
import { StickyNote, PersonalTask } from '../types/workspace.types';
import { Plus, CheckCircle, Circle, Trash2, Pin, GripHorizontal, Loader2, LayoutDashboard } from 'lucide-react';
import { motion, useDragControls, Reorder } from 'framer-motion';
import clsx from 'clsx';

const StickyNoteCard = ({ note, notes, setNotes, updateStickyNote, deleteStickyNote, boardRef, colors }: any) => {
  const controls = useDragControls();
  
  return (
    <motion.div
      drag
      dragControls={controls}
      dragListener={false}
      dragConstraints={boardRef}
      dragMomentum={false}
      onDragEnd={(e, info) => {
        updateStickyNote(note.id, {
          positionX: note.positionX + info.offset.x,
          positionY: note.positionY + info.offset.y
        });
      }}
      initial={{ x: note.positionX || 100, y: note.positionY || 100 }}
      style={{ width: note.width || 256, height: note.height || 256 }}
      onMouseUp={(e) => {
        const target = e.currentTarget;
        if (target.offsetWidth !== (note.width || 256) || target.offsetHeight !== (note.height || 256)) {
          updateStickyNote(note.id, {
            width: target.offsetWidth,
            height: target.offsetHeight
          });
        }
      }}
      className={clsx(
        "absolute min-w-[200px] min-h-[200px] rounded-xl shadow-2xl p-4 flex flex-col backdrop-blur-md border resize overflow-hidden group",
        colors[note.color] || colors['Yellow']
      )}
    >
      <div 
        className="flex items-center justify-between mb-3 border-b border-crm-border pb-2 cursor-grab active:cursor-grabbing"
        onPointerDown={(e) => controls.start(e)}
      >
        <div className="flex items-center gap-1.5 flex-1">
          <GripHorizontal className="w-4 h-4 opacity-50" />
          {Object.keys(colors).map(c => (
            <button
              key={c}
              onClick={(e) => { e.stopPropagation(); updateStickyNote(note.id, { color: c }); }}
              className={clsx(
                "w-3 h-3 rounded-full border transition-transform hover:scale-125",
                note.color === c ? "scale-125 border-white" : "border-white/30",
                c === 'Yellow' ? "bg-yellow-400" : c === 'Blue' ? "bg-blue-400" : c === 'Green' ? "bg-emerald-400" : c === 'Purple' ? "bg-purple-400" : "bg-pink-400"
              )}
            />
          ))}
        </div>
        <div className="flex items-center gap-1">
          <button onClick={(e) => { e.stopPropagation(); deleteStickyNote(note.id); }} className="p-1 hover:dark:bg-black/20 bg-gray-50/80 rounded text-crm-text/70 hover:text-crm-text transition-colors">
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
      <input
        type="text"
        value={note.title}
        onChange={e => {
          const newNotes = notes.map((n: any) => n.id === note.id ? { ...n, title: e.target.value } : n);
          setNotes(newNotes);
        }}
        onBlur={e => updateStickyNote(note.id, { title: e.target.value })}
        placeholder="Note Title"
        className="bg-transparent font-bold text-crm-text mb-2 focus:outline-none placeholder:text-crm-text/50"
      />
      <textarea maxLength={500}
        value={note.content}
        onChange={e => {
          const newNotes = notes.map((n: any) => n.id === note.id ? { ...n, content: e.target.value } : n);
          setNotes(newNotes);
        }}
        onBlur={e => updateStickyNote(note.id, { content: e.target.value })}
        placeholder="Type your note here..."
        className="bg-transparent flex-1 text-sm text-crm-text focus:outline-none resize-none placeholder:text-crm-text/50 custom-scrollbar"
      />
    </motion.div>
  );
};

export const WorkspacePage: React.FC = () => {
  const [tasks, setTasks] = useState<PersonalTask[]>([]);
  const [notes, setNotes] = useState<StickyNote[]>([]);
  const [loading, setLoading] = useState(true);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const boardRef = useRef<HTMLDivElement>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [tasksRes, notesRes] = await Promise.all([
        api.get('/api/workspace/todos').catch(() => ({ data: { data: [] } })),
        api.get('/api/workspace/sticky-notes').catch(() => ({ data: { data: [] } }))
      ]);

      setTasks(tasksRes.data?.data || tasksRes.data || []);
      setNotes(notesRes.data?.data || notesRes.data || []);
    } catch (error) {
      console.error('Failed to load workspace', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    try {
      const res = await api.post('/api/workspace/todos', {
        title: newTaskTitle,
        priority: 'MEDIUM',
        status: 'TODO'
      });
      const t = res.data?.data || res.data;
      setTasks([t, ...tasks]);
      setNewTaskTitle('');
    } catch (error) {
      console.error('Error adding task', error);
    }
  };

  const toggleTaskStatus = async (id: string, currentStatus: string) => {
    const newStatus = currentStatus === 'DONE' ? 'TODO' : 'DONE';
    const task = tasks.find(t => t.id === id);
    if (!task) return;
    try {
      const payload = { ...task, status: newStatus };
      const res = await api.put(`/api/workspace/todos/${id}`, payload);
      const updated = res.data?.data || res.data;
      setTasks(tasks.map(t => t.id === id ? updated : t));
    } catch (error) {
      console.error('Error toggling task', error);
    }
  };

  const deleteTask = async (id: string) => {
    try {
      await api.delete(`/api/workspace/todos/${id}`);
      setTasks(tasks.filter(t => t.id !== id));
    } catch (error) {
      console.error('Error deleting task', error);
    }
  };

  const handleReorder = async (newOrder: PersonalTask[]) => {
    setTasks(newOrder); // Optimistic UI update
    try {
      const taskIds = newOrder.map(t => t.id);
      await api.put('/api/workspace/todos/reorder', taskIds);
    } catch (error) {
      console.error('Error reordering tasks', error);
    }
  };

  const addStickyNote = async () => {
    try {
      const res = await api.post('/api/workspace/sticky-notes', {
        title: 'New Note',
        content: '',
        color: 'Yellow',
        positionX: Math.round(Math.random() * 200),
        positionY: Math.round(Math.random() * 200),
      });
      const n = res.data?.data || res.data;
      setNotes([...notes, n]);
    } catch (error) {
      console.error('Error adding note', error);
    }
  };

  const updateStickyNote = async (id: string, updates: Partial<StickyNote>) => {
    try {
      const existing = notes.find(n => n.id === id);
      if (!existing) return;
      
      const payload = { ...existing, ...updates };
      // Optimistic update for UI feel (important for color changes)
      setNotes(notes.map(n => n.id === id ? payload : n));
      const res = await api.put(`/api/workspace/sticky-notes/${id}`, payload);
      const updated = res.data?.data || res.data;
      setNotes(currentNotes => currentNotes.map(n => n.id === id ? updated : n));
    } catch (error) {
      console.error('Error updating note', error);
    }
  };

  const deleteStickyNote = async (id: string) => {
    try {
      await api.delete(`/api/workspace/sticky-notes/${id}`);
      setNotes(notes.filter(n => n.id !== id));
    } catch (error) {
      console.error('Error deleting note', error);
    }
  };

  const colors: Record<string, string> = {
    'Yellow': 'bg-yellow-400/20 border-yellow-500/50 text-yellow-100',
    'Blue': 'bg-blue-400/20 border-blue-500/50 text-blue-100',
    'Green': 'bg-emerald-400/20 border-emerald-500/50 text-emerald-100',
    'Purple': 'bg-purple-400/20 border-purple-500/50 text-purple-100',
    'Pink': 'bg-pink-400/20 border-pink-500/50 text-pink-100'
  };

  return (
    <div className="h-[calc(100vh-5rem)] flex flex-col space-y-6 overflow-hidden">
      <div className="flex items-center justify-between flex-shrink-0">
        <div>
          <h1 className="text-2xl font-bold text-crm-text flex items-center gap-3">
            <LayoutDashboard className="w-7 h-7 text-crm-primary" />
            My Private Workspace
          </h1>
          <p className="text-sm text-crm-muted mt-1">Your personal area. Only you can see this.</p>
        </div>
        <button onClick={addStickyNote} className="flex items-center gap-2 px-4 py-2 bg-crm-primary hover:bg-crm-primary-hover text-white rounded-lg font-semibold transition-colors">
          <Plus className="w-4 h-4" />
          Add Sticky Note
        </button>
      </div>

      <div className="flex flex-1 gap-6 min-h-0">
        {/* Left Col: To-Do & Pinned */}
        <div className="w-80 flex flex-col gap-6 flex-shrink-0 h-full">
          {/* To-Do List */}
          <div className="bg-crm-card border border-crm-border rounded-xl flex flex-col flex-1 min-h-[300px]">
            <div className="p-4 border-b border-crm-border bg-crm-surface/50">
              <h2 className="font-bold text-crm-text">Personal To-Do</h2>
            </div>
            <div className="p-4 border-b border-crm-border">
              <form onSubmit={handleAddTask} className="flex gap-2">
                <input 
                  type="text" 
                  value={newTaskTitle}
                  onChange={e => setNewTaskTitle(e.target.value)}
                  placeholder="Add a task..." 
                  className="flex-1 bg-crm-surface border border-crm-border rounded-lg px-3 py-1.5 text-sm text-crm-text placeholder:text-crm-muted focus:outline-none focus:border-crm-primary"
                />
                <button type="submit" disabled={!newTaskTitle.trim()} className="p-1.5 bg-crm-surface hover:bg-crm-primary border border-crm-border hover:border-crm-primary text-crm-muted hover:text-white rounded-lg transition-colors">
                  <Plus className="w-4 h-4" />
                </button>
              </form>
            </div>
            <div className="flex-1 overflow-y-auto custom-scrollbar p-2">
              {loading ? (
                <div className="flex justify-center p-4"><Loader2 className="w-5 h-5 animate-spin text-crm-muted" /></div>
              ) : tasks.length === 0 ? (
                <div className="text-center p-4 text-xs text-crm-muted">No tasks yet.</div>
              ) : (
                <Reorder.Group axis="y" values={tasks} onReorder={handleReorder} className="space-y-1">
                  {tasks.map(task => (
                    <Reorder.Item key={task.id} value={task} className="flex items-center justify-between p-2 hover:bg-crm-surface/50 rounded-lg group transition-colors cursor-grab active:cursor-grabbing">
                      <div className="flex items-center gap-3 flex-1 overflow-hidden">
                        <GripHorizontal className="w-4 h-4 text-crm-muted opacity-30 hover:opacity-100 flex-shrink-0" />
                        <button onPointerDown={(e) => e.stopPropagation()} onClick={() => toggleTaskStatus(task.id, task.status)} className="text-crm-muted hover:text-crm-primary transition-colors flex-shrink-0">
                          {task.status === 'DONE' ? <CheckCircle className="w-4 h-4 text-emerald-400" /> : <Circle className="w-4 h-4" />}
                        </button>
                        <span className={clsx("text-sm truncate select-none", task.status === 'DONE' ? "text-crm-muted line-through" : "text-crm-text")}>{task.title}</span>
                      </div>
                      <button onPointerDown={(e) => e.stopPropagation()} onClick={() => deleteTask(task.id)} className="opacity-0 group-hover:opacity-100 p-1 text-crm-muted hover:text-rose-400 transition-all flex-shrink-0">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </Reorder.Item>
                  ))}
                </Reorder.Group>
              )}
            </div>
          </div>

        </div>

        {/* Right Col: Sticky Note Board */}
        <div ref={boardRef} className="flex-1 bg-crm-surface/20 border border-dashed border-crm-border/50 rounded-xl relative overflow-auto custom-scrollbar bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-crm-surface/40 to-transparent">
          <div className="min-w-full min-h-full">
            {loading ? (
              <div className="absolute inset-0 flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-crm-primary/50" /></div>
            ) : (
              notes.map(note => (
                <StickyNoteCard 
                  key={note.id} 
                  note={note} 
                  notes={notes} 
                  setNotes={setNotes} 
                  updateStickyNote={updateStickyNote} 
                  deleteStickyNote={deleteStickyNote} 
                  boardRef={boardRef} 
                  colors={colors} 
                />
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
