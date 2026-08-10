import React, { useEffect, useState } from 'react';
import { FolderOpen, ExternalLink } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { projectTeamService, TeamMember, PROJECT_ROLES } from '../../../project/services/projectTeamService';
import toast from 'react-hot-toast';

interface Props {
  employeeId: number;
}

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

const getRoleLabel = (role: string) =>
  PROJECT_ROLES.find((r: { value: string; label: string }) => r.value === role)?.label ?? role.replace(/_/g, ' ');

export const EmployeeProjectsTab: React.FC<Props> = ({ employeeId }) => {
  const navigate = useNavigate();
  const [assignments, setAssignments] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await projectTeamService.getProjectsByEmployee(employeeId);
        const data = (res.data as any).data || res.data;
        setAssignments(Array.isArray(data) ? data : []);
      } catch {
        toast.error('Failed to load project assignments');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [employeeId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-48">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-crm-primary" />
      </div>
    );
  }

  if (assignments.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-crm-muted gap-3">
        <FolderOpen className="w-12 h-12 opacity-30" />
        <p className="text-lg font-medium">No project assignments</p>
        <p className="text-sm">This employee has not been assigned to any projects yet.</p>
      </div>
    );
  }

  const active = assignments.filter(a => a.active);
  const inactive = assignments.filter(a => !a.active);

  const renderSection = (items: TeamMember[], title: string) => (
    items.length === 0 ? null : (
      <div className="space-y-3">
        <h4 className="text-xs font-semibold text-crm-muted uppercase tracking-wide">{title}</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {items.map(a => (
            <div key={a.id}
              className="crm-card p-4 flex flex-col gap-3 hover:border-crm-primary/40 transition-colors group">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-crm-text group-hover:text-crm-primary transition-colors">
                    {a.projectName}
                  </p>
                  <p className="text-xs text-crm-muted mt-0.5">{a.projectCode}</p>
                </div>
                <button
                  onClick={() => navigate(`/projects/${a.projectId}`)}
                  className="p-1.5 rounded-lg text-crm-muted hover:text-crm-primary hover:bg-crm-primary/10 transition-colors flex-shrink-0"
                  title="View Project"
                >
                  <ExternalLink className="w-4 h-4" />
                </button>
              </div>

              <div className="flex flex-wrap gap-2 items-center">
                <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium border ${
                  ROLE_COLORS[a.projectRole] ?? 'bg-gray-500/10 text-gray-400 border-gray-500/20'
                }`}>
                  {getRoleLabel(a.projectRole)}
                </span>
                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium border ${
                  a.active
                    ? 'bg-green-500/10 text-green-400 border-green-500/20'
                    : 'bg-gray-500/10 text-gray-400 border-gray-500/20'
                }`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${a.active ? 'bg-green-400' : 'bg-gray-400'}`} />
                  {a.active ? 'Active' : 'Inactive'}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
                <div>
                  <span className="text-crm-muted">Allocation</span>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <div className="flex-1 bg-crm-border rounded-full h-1">
                      <div className="bg-crm-primary h-1 rounded-full" style={{ width: `${a.allocationPercentage}%` }} />
                    </div>
                    <span className="text-crm-text font-medium">{a.allocationPercentage}%</span>
                  </div>
                </div>
                <div>
                  <span className="text-crm-muted">Joined</span>
                  <p className="text-crm-text font-medium mt-0.5">
                    {a.joinedDate ? new Date(a.joinedDate).toLocaleDateString() : '—'}
                  </p>
                </div>
                {a.leftDate && (
                  <div className="col-span-2">
                    <span className="text-crm-muted">Left</span>
                    <p className="text-crm-text font-medium mt-0.5">
                      {new Date(a.leftDate).toLocaleDateString()}
                    </p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  );

  return (
    <div className="space-y-6">
      {/* Summary bar */}
      <div className="flex items-center gap-4 p-4 bg-crm-surface border border-crm-border rounded-xl">
        <div className="text-center">
          <p className="text-2xl font-bold text-crm-text">{assignments.length}</p>
          <p className="text-xs text-crm-muted">Total</p>
        </div>
        <div className="w-px h-8 bg-crm-border" />
        <div className="text-center">
          <p className="text-2xl font-bold text-green-400">{active.length}</p>
          <p className="text-xs text-crm-muted">Active</p>
        </div>
        <div className="w-px h-8 bg-crm-border" />
        <div className="text-center">
          <p className="text-2xl font-bold text-crm-muted">{inactive.length}</p>
          <p className="text-xs text-crm-muted">Past</p>
        </div>
      </div>

      {renderSection(active, 'Active Projects')}
      {renderSection(inactive, 'Past Projects')}
    </div>
  );
};
