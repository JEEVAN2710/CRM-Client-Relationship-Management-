import React, { useEffect, useState } from 'react';
import {
  UserPlus, Search, Filter, Users, Code2, TestTube2,
  Palette, Crown, MoreVertical, Edit, Trash2, PauseCircle,
  PlayCircle, ChevronDown, X, CheckCircle
} from 'lucide-react';
import {
  projectTeamService, TeamMember, TeamStats, TeamSearchParams, PROJECT_ROLES, TeamMemberRequest
} from '../services/projectTeamService';
import { employeeService } from '../../hr/employee/services/employeeService';
import { useAuth } from '../../auth/context/AuthContext';
import toast from 'react-hot-toast';

interface Props {
  projectId: number;
  projectName: string;
}

// ─── Role colour map ────────────────────────────────────────────────────────
const ROLE_COLORS: Record<string, string> = {
  PROJECT_MANAGER:      'bg-purple-500/10 text-purple-400 border-purple-500/20',
  TEAM_LEAD:            'bg-blue-500/10 text-blue-400 border-blue-500/20',
  BACKEND_DEVELOPER:    'bg-green-500/10 text-green-400 border-green-500/20',
  FRONTEND_DEVELOPER:   'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
  FULL_STACK_DEVELOPER: 'bg-teal-500/10 text-teal-400 border-teal-500/20',
  UI_UX_DESIGNER:       'bg-pink-500/10 text-pink-400 border-pink-500/20',
  QA_ENGINEER:          'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
  DEVOPS_ENGINEER:      'bg-orange-500/10 text-orange-400 border-orange-500/20',
  BUSINESS_ANALYST:     'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
  PRODUCT_OWNER:        'bg-rose-500/10 text-rose-400 border-rose-500/20',
  SCRUM_MASTER:         'bg-violet-500/10 text-violet-400 border-violet-500/20',
  INTERN:               'bg-gray-500/10 text-gray-400 border-gray-500/20',
};

// ─── Avatar ─────────────────────────────────────────────────────────────────
const Avatar: React.FC<{ member: TeamMember; size?: 'sm' | 'md' }> = ({ member, size = 'md' }) => {
  const dim = size === 'sm' ? 'w-8 h-8 text-xs' : 'w-10 h-10 text-sm';
  if (member.profilePhoto) {
    return <img src={member.profilePhoto} alt={member.fullName} className={`${dim} rounded-full object-cover flex-shrink-0`} />;
  }
  const initials = (member.firstName[0] ?? '') + (member.lastName[0] ?? '');
  return (
    <div className={`${dim} rounded-full bg-crm-primary/20 text-crm-primary flex items-center justify-center font-bold flex-shrink-0`}>
      {initials}
    </div>
  );
};

// ─── Stat Card ───────────────────────────────────────────────────────────────
const StatCard: React.FC<{ icon: React.ReactNode; label: string; value: number | string; color: string }> = ({ icon, label, value, color }) => (
  <div className={`crm-card p-4 flex items-center gap-4 border-l-4 ${color}`}>
    <div className="text-2xl">{icon}</div>
    <div>
      <p className="text-2xl font-bold text-crm-text">{value}</p>
      <p className="text-xs text-crm-muted">{label}</p>
    </div>
  </div>
);

// ─── Assign / Edit Dialog ─────────────────────────────────────────────────────
interface DialogProps {
  projectId: number;
  editing?: TeamMember | null;
  onClose: () => void;
  onSaved: () => void;
}

const AssignMemberDialog: React.FC<DialogProps> = ({ projectId, editing, onClose, onSaved }) => {
  const [employees, setEmployees] = useState<any[]>([]);
  const [form, setForm] = useState<TeamMemberRequest>({
    employeeId: editing?.employeeId ?? 0,
    projectRole: editing?.projectRole ?? 'BACKEND_DEVELOPER',
    allocationPercentage: editing?.allocationPercentage ?? 100,
    joinedDate: editing?.joinedDate ?? new Date().toISOString().split('T')[0],
  });
  const [loading, setLoading] = useState(false);
  const [empSearch, setEmpSearch] = useState('');
  const [loadingEmps, setLoadingEmps] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await employeeService.searchEmployees({ page: 0, size: 200 });
        const data = (res.data as any).data || res.data;
        setEmployees(data.content || data || []);
      } catch { /* ignore */ }
      finally { setLoadingEmps(false); }
    };
    load();
  }, []);

  const filtered = employees.filter(e =>
    `${e.firstName} ${e.lastName} ${e.employeeCode}`.toLowerCase().includes(empSearch.toLowerCase())
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.employeeId) { toast.error('Please select an employee'); return; }
    setLoading(true);
    try {
      if (editing) {
        await projectTeamService.updateMember(projectId, editing.id, form);
        toast.success('Member updated!');
      } else {
        await projectTeamService.addMember(projectId, form);
        toast.success('Member added!');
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
      <div className="crm-card w-full max-w-lg shadow-2xl animate-fade-in">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-crm-border">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-crm-primary/20 flex items-center justify-center">
              <UserPlus className="w-5 h-5 text-crm-primary" />
            </div>
            <h2 className="text-lg font-semibold text-crm-text">
              {editing ? 'Edit Team Member' : 'Add Team Member'}
            </h2>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg text-crm-muted hover:text-crm-text hover:bg-crm-surface transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Employee selector */}
          {!editing && (
            <div>
              <label className="block text-sm font-medium text-crm-text mb-1.5">Select Employee</label>
              <input
                type="text"
                placeholder="Search by name or code…"
                value={empSearch}
                onChange={e => setEmpSearch(e.target.value)}
                className="w-full bg-crm-card border border-crm-border text-crm-text text-sm rounded-xl py-2 px-3 focus:outline-none focus:border-crm-primary focus:ring-1 focus:ring-crm-primary transition-all mb-2"
              />
              <div className="max-h-40 overflow-y-auto border border-crm-border rounded-lg divide-y divide-crm-border">
                {loadingEmps ? (
                  <div className="p-3 text-crm-muted text-sm text-center">Loading…</div>
                ) : filtered.length === 0 ? (
                  <div className="p-3 text-crm-muted text-sm text-center">No employees found</div>
                ) : filtered.map((emp: any) => (
                  <button
                    key={emp.id}
                    type="button"
                    onClick={() => setForm(f => ({ ...f, employeeId: emp.id }))}
                    className={`w-full flex items-center gap-3 p-3 hover:bg-crm-primary/5 transition-colors text-left ${
                      form.employeeId === emp.id ? 'bg-crm-primary/10 border-l-2 border-crm-primary' : ''
                    }`}
                  >
                    <div className="w-7 h-7 rounded-full bg-crm-primary/20 text-crm-primary flex items-center justify-center text-xs font-bold flex-shrink-0">
                      {emp.firstName?.[0]}{emp.lastName?.[0]}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm text-crm-text font-medium truncate">{emp.firstName} {emp.lastName}</p>
                      <p className="text-xs text-crm-muted truncate">{emp.employeeCode} · {emp.department}</p>
                    </div>
                    {form.employeeId === emp.id && <CheckCircle className="w-4 h-4 text-crm-primary ml-auto flex-shrink-0" />}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Role */}
          <div>
            <label className="block text-sm font-medium text-crm-text mb-1.5">Project Role</label>
            <div className="relative">
              <select
                value={form.projectRole}
                onChange={e => setForm(f => ({ ...f, projectRole: e.target.value }))}
                className="w-full bg-crm-card border border-crm-border text-crm-text text-sm rounded-xl py-2 pl-3 pr-10 appearance-none focus:outline-none focus:border-crm-primary focus:ring-1 focus:ring-crm-primary transition-all cursor-pointer"
              >
                {PROJECT_ROLES.map(r => (
                  <option key={r.value} value={r.value}>{r.label}</option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-crm-muted pointer-events-none" />
            </div>
          </div>

          {/* Allocation */}
          <div>
            <label className="block text-sm font-medium text-crm-text mb-1.5">
              Allocation: <span className="text-crm-primary font-bold">{form.allocationPercentage}%</span>
            </label>
            <input
              type="range"
              min={1} max={100} step={5}
              value={form.allocationPercentage}
              onChange={e => setForm(f => ({ ...f, allocationPercentage: Number(e.target.value) }))}
              className="w-full accent-crm-primary"
            />
            <div className="flex justify-between text-xs text-crm-muted mt-1">
              <span>1%</span><span>50%</span><span>100%</span>
            </div>
          </div>

          {/* Joined Date */}
          <div>
            <label className="block text-sm font-medium text-crm-text mb-1.5">Joined Date</label>
            <input
              type="date"
              value={form.joinedDate}
              onChange={e => setForm(f => ({ ...f, joinedDate: e.target.value }))}
              className="w-full bg-crm-card border border-crm-border text-crm-text text-sm rounded-xl py-2 px-3 focus:outline-none focus:border-crm-primary focus:ring-1 focus:ring-crm-primary transition-all"
              required
            />
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose}
              className="flex-1 px-4 py-2.5 border border-crm-border rounded-xl text-crm-muted hover:text-crm-text hover:bg-crm-surface transition-colors text-sm font-medium">
              Cancel
            </button>
            <button type="submit" disabled={loading}
              className="flex-1 px-4 py-2.5 bg-crm-primary text-white rounded-xl hover:bg-crm-primary/90 disabled:opacity-60 transition-colors text-sm font-medium">
              {loading ? 'Saving…' : editing ? 'Update Member' : 'Add Member'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ─── Row Actions Dropdown ────────────────────────────────────────────────────
const ActionMenu: React.FC<{
  member: TeamMember;
  canWrite: boolean;
  onEdit: () => void;
  onRemove: () => void;
  onToggleActive: () => void;
}> = ({ member, canWrite, onEdit, onRemove, onToggleActive }) => {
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
          <div className="absolute right-0 mt-1 w-44 crm-card shadow-xl z-20 py-1 border border-crm-border rounded-xl overflow-hidden">
            <button onClick={() => { setOpen(false); onEdit(); }}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-crm-text hover:bg-crm-primary/5 transition-colors">
              <Edit className="w-4 h-4 text-crm-muted" /> Edit
            </button>
            <button onClick={() => { setOpen(false); onToggleActive(); }}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-crm-text hover:bg-crm-primary/5 transition-colors">
              {member.active
                ? <><PauseCircle className="w-4 h-4 text-yellow-400" /> Deactivate</>
                : <><PlayCircle className="w-4 h-4 text-green-400" /> Reactivate</>}
            </button>
            <div className="border-t border-crm-border my-1" />
            <button onClick={() => { setOpen(false); onRemove(); }}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-crm-danger hover:bg-crm-danger/5 transition-colors">
              <Trash2 className="w-4 h-4" /> Remove
            </button>
          </div>
        </>
      )}
    </div>
  );
};

// ─── Main Component ───────────────────────────────────────────────────────────
export const ProjectTeamTab: React.FC<Props> = ({ projectId, projectName: _projectName }) => {
  const { currentUser } = useAuth();
  const canWrite = currentUser?.role === 'ADMIN' || currentUser?.role === 'HR_MANAGER' || currentUser?.role === 'SALES_MANAGER';

  const [members, setMembers] = useState<TeamMember[]>([]);
  const [stats, setStats] = useState<TeamStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterRole, setFilterRole] = useState('');
  const [filterActive, setFilterActive] = useState<string>('');
  const [showDialog, setShowDialog] = useState(false);
  const [editing, setEditing] = useState<TeamMember | null>(null);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const load = async () => {
    setLoading(true);
    try {
      const params: TeamSearchParams = {
        search: search || undefined,
        role: filterRole || undefined,
        active: filterActive !== '' ? filterActive === 'true' : undefined,
        page,
        size: 20,
      };
      const [teamRes, statsRes] = await Promise.all([
        projectTeamService.searchTeamMembers(projectId, params),
        projectTeamService.getTeamStats(projectId),
      ]);
      const teamData = (teamRes.data as any).data || teamRes.data;
      setMembers(teamData.content || teamData || []);
      setTotalPages(teamData.totalPages ?? 1);
      setStats((statsRes.data as any).data || statsRes.data);
    } catch (e) {
      toast.error('Failed to load team data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [projectId, search, filterRole, filterActive, page]);

  const handleRemove = async (member: TeamMember) => {
    if (!window.confirm(`Remove ${member.fullName} from this project?`)) return;
    try {
      await projectTeamService.removeMember(projectId, member.id);
      toast.success(`${member.fullName} removed`);
      load();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to remove member');
    }
  };

  const handleToggleActive = async (member: TeamMember) => {
    try {
      if (member.active) {
        await projectTeamService.deactivateMember(projectId, member.id);
        toast.success(`${member.fullName} deactivated`);
      } else {
        await projectTeamService.reactivateMember(projectId, member.id);
        toast.success(`${member.fullName} reactivated`);
      }
      load();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Operation failed');
    }
  };

  return (
    <div className="space-y-6">
      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
          <StatCard icon={<Users />} label="Total Members" value={stats.totalMembers} color="border-crm-primary" />
          <StatCard icon={<CheckCircle />} label="Active" value={stats.activeMembers} color="border-green-500" />
          <StatCard icon={<Code2 />} label="Developers" value={stats.developers} color="border-teal-500" />
          <StatCard icon={<TestTube2 />} label="QA" value={stats.qaEngineers} color="border-yellow-500" />
          <StatCard icon={<Palette />} label="Designers" value={stats.designers} color="border-pink-500" />
          <StatCard icon={<Crown />} label="Managers" value={stats.managers} color="border-purple-500" />
          <StatCard icon={<Filter />} label="Avg Allocation" value={`${stats.averageAllocation}%`} color="border-blue-500" />
        </div>
      )}

      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-crm-muted" />
          <input
            type="text"
            placeholder="Search by name..."
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(0); }}
            className="w-full bg-crm-card border border-crm-border text-crm-text text-sm rounded-xl py-2 pl-9 pr-4 focus:outline-none focus:border-crm-primary focus:ring-1 focus:ring-crm-primary transition-all"
          />
        </div>

        <div className="relative">
          <select value={filterRole} onChange={e => { setFilterRole(e.target.value); setPage(0); }}
            className="w-full bg-crm-card border border-crm-border text-crm-text text-sm rounded-xl py-2 pl-3 pr-8 appearance-none focus:outline-none focus:border-crm-primary focus:ring-1 focus:ring-crm-primary transition-all cursor-pointer">
            <option value="">All Roles</option>
            {PROJECT_ROLES.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
          </select>
          <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-crm-muted pointer-events-none" />
        </div>

        <div className="relative">
          <select value={filterActive} onChange={e => { setFilterActive(e.target.value); setPage(0); }}
            className="w-full bg-crm-card border border-crm-border text-crm-text text-sm rounded-xl py-2 pl-3 pr-8 appearance-none focus:outline-none focus:border-crm-primary focus:ring-1 focus:ring-crm-primary transition-all cursor-pointer">
            <option value="">All Status</option>
            <option value="true">Active</option>
            <option value="false">Inactive</option>
          </select>
          <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-crm-muted pointer-events-none" />
        </div>

        {canWrite && (
          <button
            onClick={() => { setEditing(null); setShowDialog(true); }}
            className="flex items-center gap-2 px-4 py-2.5 bg-crm-primary text-white rounded-xl hover:bg-crm-primary/90 transition-colors text-sm font-medium ml-auto"
          >
            <UserPlus className="w-4 h-4" /> Add Member
          </button>
        )}
      </div>

      {/* Table */}
      <div className="crm-card overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-48">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-crm-primary" />
          </div>
        ) : members.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-crm-muted gap-3">
            <Users className="w-12 h-12 opacity-30" />
            <p className="text-lg font-medium">No team members found</p>
            {canWrite && <p className="text-sm">Click "Add Member" to assign someone to this project.</p>}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-crm-border">
                  {['Employee', 'Department', 'Designation', 'Project Role', 'Allocation', 'Joined', 'Status', ''].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-crm-muted uppercase tracking-wide whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-crm-border">
                {members.map(member => (
                  <tr key={member.id} className="hover:bg-crm-surface/50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar member={member} />
                        <div>
                          <p className="text-sm font-medium text-crm-text">{member.fullName}</p>
                          <p className="text-xs text-crm-muted">{member.employeeCode}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-crm-muted whitespace-nowrap">{member.department || '—'}</td>
                    <td className="px-4 py-3 text-sm text-crm-muted whitespace-nowrap">{member.designation || '—'}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium border ${ROLE_COLORS[member.projectRole] ?? 'bg-gray-500/10 text-gray-400 border-gray-500/20'}`}>
                        {member.projectRoleLabel}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-20 bg-crm-border rounded-full h-1.5">
                          <div
                            className="bg-crm-primary h-1.5 rounded-full transition-all"
                            style={{ width: `${member.allocationPercentage}%` }}
                          />
                        </div>
                        <span className="text-xs text-crm-muted">{member.allocationPercentage}%</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-crm-muted whitespace-nowrap">
                      {member.joinedDate ? new Date(member.joinedDate).toLocaleDateString() : '—'}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium ${
                        member.active
                          ? 'bg-green-500/10 text-green-400 border border-green-500/20'
                          : 'bg-gray-500/10 text-gray-400 border border-gray-500/20'
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${member.active ? 'bg-green-400' : 'bg-gray-400'}`} />
                        {member.active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <ActionMenu
                        member={member}
                        canWrite={canWrite}
                        onEdit={() => { setEditing(member); setShowDialog(true); }}
                        onRemove={() => handleRemove(member)}
                        onToggleActive={() => handleToggleActive(member)}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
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

      {/* Dialog */}
      {showDialog && (
        <AssignMemberDialog
          projectId={projectId}
          editing={editing}
          onClose={() => { setShowDialog(false); setEditing(null); }}
          onSaved={() => { setShowDialog(false); setEditing(null); load(); }}
        />
      )}
    </div>
  );
};
