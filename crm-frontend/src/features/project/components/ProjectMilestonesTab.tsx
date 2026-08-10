import React, { useEffect, useState } from 'react';
import {
  Flag, CheckCircle, Clock, AlertTriangle, Calendar, TrendingUp,
  Search, Filter, Plus, Edit, Trash2, MoreVertical, X,
  List, GitCommit
} from 'lucide-react';
import {
  milestoneService, Milestone, MilestoneStats, MilestoneSearchParams,
  MilestoneRequest, MILESTONE_STATUSES, MILESTONE_PRIORITIES
} from '../services/milestoneService';
import { projectTeamService } from '../services/projectTeamService';
import { useAuth } from '../../auth/context/AuthContext';
import toast from 'react-hot-toast';

interface Props {
  projectId: number;
  projectStartDate?: string;
  projectEndDate?: string;
}

// ─── Stat Card ───────────────────────────────────────────────────────────────
const StatCard: React.FC<{ icon: React.ReactNode; label: string; value: number | string; gradient: string }> = ({ icon, label, value, gradient }) => (
  <div className={`crm-card p-4 relative overflow-hidden group`}>
    <div className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-5 group-hover:opacity-10 transition-opacity`} />
    <div className="flex items-center gap-4 relative z-10">
      <div className={`text-2xl p-3 rounded-xl bg-crm-surface/50 backdrop-blur-sm shadow-sm`}>{icon}</div>
      <div>
        <p className="text-2xl font-bold text-crm-text">{value}</p>
        <p className="text-xs text-crm-muted font-medium">{label}</p>
      </div>
    </div>
  </div>
);

// ─── Avatar ─────────────────────────────────────────────────────────────────
const Avatar: React.FC<{ name?: string; photo?: string; size?: 'sm' | 'md' }> = ({ name = 'Unknown', photo, size = 'md' }) => {
  const dim = size === 'sm' ? 'w-8 h-8 text-xs' : 'w-10 h-10 text-sm';
  if (photo) {
    return <img src={photo} alt={name} className={`${dim} rounded-full object-cover flex-shrink-0`} />;
  }
  const initials = name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  return (
    <div className={`${dim} rounded-full bg-crm-primary/20 text-crm-primary flex items-center justify-center font-bold flex-shrink-0`}>
      {initials}
    </div>
  );
};

// ─── Create/Edit Dialog ─────────────────────────────────────────────────────
interface DialogProps {
  projectId: number;
  editing?: Milestone | null;
  onClose: () => void;
  onSaved: () => void;
}

const MilestoneDialog: React.FC<DialogProps> = ({ projectId, editing, onClose, onSaved }) => {
  const [teamMembers, setTeamMembers] = useState<any[]>([]);
  const [form, setForm] = useState<MilestoneRequest>({
    title: editing?.title || '',
    description: editing?.description || '',
    status: editing?.status || 'PLANNED',
    priority: editing?.priority || 'MEDIUM',
    startDate: editing?.startDate || '',
    plannedEndDate: editing?.plannedEndDate || '',
    ownerEmployeeId: editing?.ownerEmployeeId,
    estimatedHours: editing?.estimatedHours,
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadTeam = async () => {
      try {
        const res = await projectTeamService.searchTeamMembers(projectId, { active: true, size: 200 });
        const data = res.data;
        if (data.success) {
          setTeamMembers(data.data.content || []);
        }
      } catch (err) {
        console.error('Failed to load team members');
      }
    };
    loadTeam();
  }, [projectId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title) { toast.error('Title is required'); return; }
    
    setLoading(true);
    try {
      if (editing) {
        await milestoneService.update(projectId, editing.id, form);
        toast.success('Milestone updated!');
      } else {
        await milestoneService.create(projectId, form);
        toast.success('Milestone created!');
      }
      onSaved();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Operation failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="crm-card w-full max-w-xl shadow-2xl animate-fade-in max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-crm-border sticky top-0 bg-crm-card z-10">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-crm-primary/20 flex items-center justify-center">
              <Flag className="w-5 h-5 text-crm-primary" />
            </div>
            <h2 className="text-lg font-semibold text-crm-text">
              {editing ? 'Edit Milestone' : 'Create Milestone'}
            </h2>
          </div>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg text-crm-muted hover:text-crm-text hover:bg-crm-surface transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div>
            <label className="block text-sm font-medium text-crm-text mb-1.5">Title <span className="text-crm-danger">*</span></label>
            <input
              type="text"
              required
              value={form.title}
              onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
              className="block w-full px-3 py-2 border border-crm-border/60 rounded-xl bg-black/40 text-crm-text focus:outline-none focus:ring-2 focus:ring-crm-primary/50 focus:border-crm-primary transition-all sm:text-sm"
              placeholder="e.g., Database Schema Design"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-crm-text mb-1.5">Description</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              className="block w-full px-3 py-2 border border-crm-border/60 rounded-xl bg-black/40 text-crm-text focus:outline-none focus:ring-2 focus:ring-crm-primary/50 focus:border-crm-primary transition-all sm:text-sm resize-none"
              placeholder="Detailed description of the milestone..."
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-crm-text mb-1.5">Status</label>
              <select
                value={form.status}
                onChange={e => setForm(f => ({ ...f, status: e.target.value }))}
                className="block w-full px-3 py-2 border border-crm-border/60 rounded-xl bg-black/40 text-crm-text focus:outline-none focus:ring-2 focus:ring-crm-primary/50 focus:border-crm-primary transition-all sm:text-sm"
              >
                {MILESTONE_STATUSES.map(s => <option key={s.value} value={s.value} className="bg-crm-surface">{s.label}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-crm-text mb-1.5">Priority</label>
              <select
                value={form.priority}
                onChange={e => setForm(f => ({ ...f, priority: e.target.value }))}
                className="block w-full px-3 py-2 border border-crm-border/60 rounded-xl bg-black/40 text-crm-text focus:outline-none focus:ring-2 focus:ring-crm-primary/50 focus:border-crm-primary transition-all sm:text-sm"
              >
                {MILESTONE_PRIORITIES.map(p => <option key={p.value} value={p.value} className="bg-crm-surface">{p.label}</option>)}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-crm-text mb-1.5">Start Date</label>
              <input
                type="date"
                value={form.startDate}
                onChange={e => setForm(f => ({ ...f, startDate: e.target.value }))}
                className="block w-full px-3 py-2 border border-crm-border/60 rounded-xl bg-black/40 text-crm-text focus:outline-none focus:ring-2 focus:ring-crm-primary/50 focus:border-crm-primary transition-all sm:text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-crm-text mb-1.5">Due Date</label>
              <input
                type="date"
                value={form.plannedEndDate}
                onChange={e => setForm(f => ({ ...f, plannedEndDate: e.target.value }))}
                className="block w-full px-3 py-2 border border-crm-border/60 rounded-xl bg-black/40 text-crm-text focus:outline-none focus:ring-2 focus:ring-crm-primary/50 focus:border-crm-primary transition-all sm:text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-crm-text mb-1.5">Owner</label>
                <select
                  value={form.ownerEmployeeId || ''}
                  onChange={e => setForm(f => ({ ...f, ownerEmployeeId: e.target.value ? Number(e.target.value) : undefined }))}
                  className="block w-full px-3 py-2 border border-crm-border/60 rounded-xl bg-black/40 text-crm-text focus:outline-none focus:ring-2 focus:ring-crm-primary/50 focus:border-crm-primary transition-all sm:text-sm"
                >
                  <option value="" className="bg-crm-surface">Unassigned</option>
                  {teamMembers.map(member => (
                    <option key={member.employeeId} value={member.employeeId} className="bg-crm-surface">
                      {member.fullName} - {member.projectRoleLabel}
                    </option>
                  ))}
                </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-crm-text mb-1.5">Est. Hours</label>
              <input
                type="number"
                min="0"
                step="0.5"
                value={form.estimatedHours || ''}
                onChange={e => setForm(f => ({ ...f, estimatedHours: e.target.value ? Number(e.target.value) : undefined }))}
                className="block w-full px-3 py-2 border border-crm-border/60 rounded-xl bg-black/40 text-crm-text focus:outline-none focus:ring-2 focus:ring-crm-primary/50 focus:border-crm-primary transition-all sm:text-sm"
                placeholder="e.g., 40"
              />
            </div>
          </div>

          <div className="flex gap-3 pt-4 border-t border-crm-border">
            <button type="button" onClick={onClose}
              className="flex-1 px-4 py-2.5 border border-crm-border rounded-xl text-crm-muted hover:text-crm-text hover:bg-crm-surface transition-colors text-sm font-medium">
              Cancel
            </button>
            <button type="submit" disabled={loading}
              className="flex-1 px-4 py-2.5 bg-crm-primary text-white rounded-xl hover:bg-crm-primary/90 disabled:opacity-60 transition-colors text-sm font-medium">
              {loading ? 'Saving...' : editing ? 'Update Milestone' : 'Create Milestone'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ─── Row Actions Dropdown ────────────────────────────────────────────────────
const ActionMenu: React.FC<{
  milestone: Milestone;
  canWrite: boolean;
  onEdit: () => void;
  onDelete: () => void;
}> = ({ milestone, canWrite, onEdit, onDelete }) => {
  const [open, setOpen] = useState(false);
  if (!canWrite) return null;
  return (
    <div className="relative">
      <button onClick={() => setOpen(o => !o)}
        className="p-1.5 rounded-lg text-crm-muted hover:text-crm-text hover:bg-crm-surface transition-colors">
        <MoreVertical className="w-4 h-4" />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute right-0 mt-1 w-32 crm-card shadow-xl z-20 py-1 border border-crm-border rounded-xl overflow-hidden">
            <button onClick={() => { setOpen(false); onEdit(); }}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-crm-text hover:bg-crm-primary/5 transition-colors">
              <Edit className="w-4 h-4 text-crm-muted" /> Edit
            </button>
            <div className="border-t border-crm-border my-1" />
            <button onClick={() => { setOpen(false); onDelete(); }}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-crm-danger hover:bg-crm-danger/5 transition-colors">
              <Trash2 className="w-4 h-4" /> Delete
            </button>
          </div>
        </>
      )}
    </div>
  );
};

// ─── Main Component ───────────────────────────────────────────────────────────
export const ProjectMilestonesTab: React.FC<Props> = ({ projectId, projectStartDate, projectEndDate }) => {
  const { currentUser } = useAuth();
  const canWrite = currentUser?.role === 'ADMIN' || 
                   currentUser?.role === 'HR_MANAGER' || 
                   currentUser?.role === 'SALES_MANAGER' ||
                   currentUser?.role === 'PROJECT_MANAGER';

  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [timelineMilestones, setTimelineMilestones] = useState<Milestone[]>([]);
  const [stats, setStats] = useState<MilestoneStats | null>(null);
  const [loading, setLoading] = useState(true);
  
  const [viewMode, setViewMode] = useState<'list' | 'timeline'>('list');
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterPriority, setFilterPriority] = useState('');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  
  const [showDialog, setShowDialog] = useState(false);
  const [editing, setEditing] = useState<Milestone | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      if (viewMode === 'list') {
        const params: MilestoneSearchParams = {
          search: search || undefined,
          status: filterStatus || undefined,
          priority: filterPriority || undefined,
          page,
          size: 20,
        };
        const [searchRes, statsRes] = await Promise.all([
          milestoneService.search(projectId, params),
          milestoneService.getStats(projectId)
        ]);
        
        if (searchRes.data.success) {
          setMilestones(searchRes.data.data.content);
          setTotalPages(searchRes.data.data.totalPages);
        }
        if (statsRes.data.success) {
          setStats(statsRes.data.data);
        }
      } else {
        const timelineRes = await milestoneService.getTimeline(projectId);
        if (timelineRes.data.success) {
          setTimelineMilestones(timelineRes.data.data);
        }
      }
    } catch (e) {
      toast.error('Failed to load milestones');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [projectId, viewMode, search, filterStatus, filterPriority, page]);

  const handleDelete = async (milestone: Milestone) => {
    if (!window.confirm(`Delete milestone "${milestone.title}"?`)) return;
    try {
      await milestoneService.delete(projectId, milestone.id);
      toast.success('Milestone deleted');
      load();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to delete milestone');
    }
  };

  return (
    <div className="space-y-6">
      {/* Stats Dashboard */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <StatCard icon={<Flag className="text-gray-400" />} label="Total Milestones" value={stats.totalMilestones} gradient="from-gray-500 to-gray-600" />
          <StatCard icon={<CheckCircle className="text-green-400" />} label="Completed" value={stats.completed} gradient="from-green-500 to-green-600" />
          <StatCard icon={<Clock className="text-yellow-400" />} label="Pending" value={stats.pending} gradient="from-yellow-500 to-yellow-600" />
          <StatCard icon={<AlertTriangle className="text-red-400" />} label="Delayed" value={stats.delayed} gradient="from-red-500 to-red-600" />
          <StatCard icon={<Calendar className="text-blue-400" />} label="Upcoming" value={stats.upcoming} gradient="from-blue-500 to-blue-600" />
          <StatCard icon={<TrendingUp className="text-purple-400" />} label="Avg Completion" value={`${stats.averageCompletion}%`} gradient="from-purple-500 to-purple-600" />
        </div>
      )}

      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-crm-card p-4 rounded-xl border border-crm-border">
        <div className="flex items-center gap-3">
          <div className="flex bg-crm-surface rounded-lg p-1 border border-crm-border">
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-md flex items-center gap-2 text-sm font-medium transition-colors ${viewMode === 'list' ? 'bg-crm-card shadow text-crm-primary' : 'text-crm-muted hover:text-crm-text'}`}
            >
              <List className="w-4 h-4" /> List
            </button>
            <button
              onClick={() => setViewMode('timeline')}
              className={`p-2 rounded-md flex items-center gap-2 text-sm font-medium transition-colors ${viewMode === 'timeline' ? 'bg-crm-card shadow text-crm-primary' : 'text-crm-muted hover:text-crm-text'}`}
            >
              <GitCommit className="w-4 h-4" /> Timeline
            </button>
          </div>
        </div>

        {viewMode === 'list' && (
          <div className="flex items-center gap-3 flex-1 justify-end">
            <div className="relative w-full max-w-md group">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                <Search size={18} className="text-crm-muted group-focus-within:text-crm-primary transition-colors" />
              </div>
              <input
                type="text"
                placeholder="Search milestones..."
                value={search}
                onChange={e => { setSearch(e.target.value); setPage(0); }}
                className="block w-full pl-10 pr-4 py-2.5 border border-crm-border/60 rounded-xl leading-5 bg-black/40 text-crm-text placeholder:text-crm-muted focus:outline-none focus:ring-2 focus:ring-crm-primary/50 focus:border-crm-primary focus:bg-black/60 transition-all sm:text-sm shadow-inner shadow-black/40"
              />
            </div>
            <select value={filterStatus} onChange={e => { setFilterStatus(e.target.value); setPage(0); }} className="block w-40 px-3 py-2.5 border border-crm-border/60 rounded-xl leading-5 bg-black/40 text-crm-text focus:outline-none focus:ring-2 focus:ring-crm-primary/50 focus:border-crm-primary focus:bg-black/60 transition-all sm:text-sm shadow-inner shadow-black/40">
              <option value="" className="bg-crm-surface">All Statuses</option>
              {MILESTONE_STATUSES.map(s => <option key={s.value} value={s.value} className="bg-crm-surface">{s.label}</option>)}
            </select>
            <select value={filterPriority} onChange={e => { setFilterPriority(e.target.value); setPage(0); }} className="block w-40 px-3 py-2.5 border border-crm-border/60 rounded-xl leading-5 bg-black/40 text-crm-text focus:outline-none focus:ring-2 focus:ring-crm-primary/50 focus:border-crm-primary focus:bg-black/60 transition-all sm:text-sm shadow-inner shadow-black/40">
              <option value="" className="bg-crm-surface">All Priorities</option>
              {MILESTONE_PRIORITIES.map(p => <option key={p.value} value={p.value} className="bg-crm-surface">{p.label}</option>)}
            </select>
          </div>
        )}

        {canWrite && (
          <button
            onClick={() => { setEditing(null); setShowDialog(true); }}
            className="flex items-center gap-2 px-4 py-2 bg-crm-primary text-white rounded-lg hover:bg-crm-primary/90 transition-colors text-sm font-medium shadow-lg shadow-crm-primary/20"
          >
            <Plus className="w-4 h-4" /> New Milestone
          </button>
        )}
      </div>

      {/* Content Area */}
      <div className="crm-card min-h-[400px]">
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-crm-primary" />
          </div>
        ) : viewMode === 'list' ? (
          /* List View */
          milestones.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-crm-muted gap-3">
              <Flag className="w-12 h-12 opacity-30" />
              <p className="text-lg font-medium">No milestones found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-crm-border bg-crm-surface/30">
                    <th className="px-4 py-3 text-left text-xs font-semibold text-crm-muted uppercase tracking-wide">Milestone</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-crm-muted uppercase tracking-wide">Owner</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-crm-muted uppercase tracking-wide">Status & Priority</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-crm-muted uppercase tracking-wide">Progress</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-crm-muted uppercase tracking-wide">Dates</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold text-crm-muted uppercase tracking-wide"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-crm-border">
                  {milestones.map(m => (
                    <tr key={m.id} className="hover:bg-crm-surface/50 transition-colors group">
                      <td className="px-4 py-4">
                        <div className="font-medium text-crm-text">{m.title}</div>
                        <div className="text-xs text-crm-muted mt-1">{m.milestoneCode}</div>
                      </td>
                      <td className="px-4 py-4">
                        {m.ownerEmployeeId ? (
                          <div className="flex items-center gap-2">
                            <Avatar name={m.ownerName} photo={m.ownerProfilePhoto} size="sm" />
                            <div>
                              <div className="text-sm font-medium text-crm-text">{m.ownerName}</div>
                              <div className="text-xs text-crm-muted">{m.ownerDesignation || 'Unassigned'}</div>
                            </div>
                          </div>
                        ) : (
                          <span className="text-sm text-crm-muted italic">Unassigned</span>
                        )}
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex flex-col gap-2 items-start">
                          <span className={`px-2 py-0.5 rounded text-xs font-medium bg-opacity-10 border ${MILESTONE_STATUSES.find(s => s.value === m.status)?.color?.replace('text-', 'bg-').replace('400', '400/10') || 'bg-gray-500/10'} ${MILESTONE_STATUSES.find(s => s.value === m.status)?.color || 'text-gray-400'} border-current`}>
                            {m.statusLabel}
                          </span>
                          <span className={`text-xs flex items-center gap-1 ${MILESTONE_PRIORITIES.find(p => p.value === m.priority)?.color || 'text-gray-400'}`}>
                            <div className="w-1.5 h-1.5 rounded-full bg-current" />
                            {m.priorityLabel}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex-1 h-2 bg-crm-surface rounded-full overflow-hidden border border-crm-border">
                            <div 
                              className={`h-full rounded-full transition-all duration-500 ${m.completionPercentage === 100 ? 'bg-green-500' : 'bg-crm-primary'}`}
                              style={{ width: `${m.completionPercentage}%` }}
                            />
                          </div>
                          <span className="text-sm font-medium text-crm-text w-10">{m.completionPercentage}%</span>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="text-sm text-crm-text">
                          {m.startDate ? new Date(m.startDate).toLocaleDateString() : '—'} 
                          <span className="text-crm-muted mx-1">to</span> 
                          {m.plannedEndDate ? new Date(m.plannedEndDate).toLocaleDateString() : '—'}
                        </div>
                        {m.estimatedHours && (
                          <div className="text-xs text-crm-muted mt-1">{m.estimatedHours}h est.</div>
                        )}
                      </td>
                      <td className="px-4 py-4 text-right">
                        <ActionMenu
                          milestone={m}
                          canWrite={canWrite}
                          onEdit={() => { setEditing(m); setShowDialog(true); }}
                          onDelete={() => handleDelete(m)}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 p-4 border-t border-crm-border">
                  <button onClick={() => setPage(p => Math.max(0, p - 1))} disabled={page === 0}
                    className="px-3 py-1.5 rounded-lg border border-crm-border text-sm text-crm-muted hover:text-crm-text hover:border-crm-primary/40 disabled:opacity-40 transition-colors">
                    Previous
                  </button>
                  <span className="text-sm text-crm-muted">Page {page + 1} of {totalPages}</span>
                  <button onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))} disabled={page >= totalPages - 1}
                    className="px-3 py-1.5 rounded-lg border border-crm-border text-sm text-crm-muted hover:text-crm-text hover:border-crm-primary/40 disabled:opacity-40 transition-colors">
                    Next
                  </button>
                </div>
              )}
            </div>
          )
        ) : (
          /* Timeline View */
          timelineMilestones.length === 0 ? (
             <div className="flex flex-col items-center justify-center py-20 text-crm-muted gap-3">
              <GitCommit className="w-12 h-12 opacity-30" />
              <p className="text-lg font-medium">No timeline data available</p>
            </div>
          ) : (
            <div className="p-8 max-w-4xl mx-auto relative">
              <div className="absolute left-[39px] top-8 bottom-8 w-px bg-crm-border" />
              
              <div className="space-y-8">
                {timelineMilestones.map((m, idx) => {
                  const statusColor = MILESTONE_STATUSES.find(s => s.value === m.status)?.color || 'text-gray-400';
                  const bgVal = statusColor.replace('text-', 'bg-');
                  
                  return (
                    <div key={m.id} className="relative flex gap-6 group">
                      <div className="relative z-10 flex flex-col items-center mt-1">
                        <div className={`w-4 h-4 rounded-full border-2 border-crm-card ring-2 ring-crm-border ${m.status === 'COMPLETED' ? 'bg-green-500 ring-green-500/30' : m.status === 'IN_PROGRESS' ? 'bg-yellow-500 ring-yellow-500/30' : 'bg-crm-surface'}`} />
                      </div>
                      
                      <div className="flex-1 bg-crm-surface border border-crm-border rounded-xl p-5 hover:border-crm-primary/50 transition-colors shadow-sm">
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <h4 className="text-lg font-semibold text-crm-text group-hover:text-crm-primary transition-colors">{m.title}</h4>
                            <p className="text-sm text-crm-muted mt-1">
                              {m.startDate ? new Date(m.startDate).toLocaleDateString() : '—'} - {m.plannedEndDate ? new Date(m.plannedEndDate).toLocaleDateString() : '—'}
                            </p>
                          </div>
                          <span className={`px-2.5 py-1 rounded-md text-xs font-medium border border-current bg-opacity-10 ${statusColor} ${bgVal.replace('400', '400/10')}`}>
                            {m.statusLabel}
                          </span>
                        </div>
                        
                        {m.description && <p className="text-sm text-crm-text-secondary mb-4 line-clamp-2">{m.description}</p>}
                        
                        <div className="flex items-center justify-between mt-4 pt-4 border-t border-crm-border/50">
                          <div className="flex items-center gap-3 w-1/2">
                            <span className="text-xs font-medium text-crm-text w-9">{m.completionPercentage}%</span>
                            <div className="flex-1 h-1.5 bg-crm-border rounded-full overflow-hidden">
                              <div 
                                className={`h-full rounded-full transition-all duration-500 ${m.completionPercentage === 100 ? 'bg-green-500' : 'bg-crm-primary'}`}
                                style={{ width: `${m.completionPercentage}%` }}
                              />
                            </div>
                          </div>
                          
                          {m.ownerEmployeeId && (
                            <div className="flex items-center gap-2">
                              <Avatar name={m.ownerName} photo={m.ownerProfilePhoto} size="sm" />
                              <span className="text-sm text-crm-text">{m.ownerName}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )
        )}
      </div>

      {showDialog && (
        <MilestoneDialog
          projectId={projectId}
          editing={editing}
          onClose={() => { setShowDialog(false); setEditing(null); }}
          onSaved={() => { setShowDialog(false); setEditing(null); load(); }}
        />
      )}
    </div>
  );
};
