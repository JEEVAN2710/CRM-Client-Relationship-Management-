import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { projectService } from '../features/project/services/projectService';
import { Project } from '../features/project/types/project.types';
import { ArrowLeft, Calendar, User, Tag, DollarSign, Clock } from 'lucide-react';
import { ProjectTeamTab } from '../features/project/components/ProjectTeamTab';
import { ProjectMilestonesTab } from '../features/project/components/ProjectMilestonesTab';
import axios from 'axios';
import { IssueTracker } from '../features/project/issue/components/IssueTracker';

const TABS = [
  'Overview',
  'Team',
  'Gantt',
  'Milestones',
  'Issues',
  'Time Tracking',
  'Documents',
  'Reports',
  'Activity'
];

export const ProjectDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('Overview');
  const [activities, setActivities] = useState<any[]>([]);

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        if (id) {
          const data = await projectService.getProjectById(id);
          setProject(data);
        }
      } catch (error) {
        console.error("Failed to fetch project details", error);
        // Fallback
        setProject({
          id: id || '1', projectCode: 'PRJ-001', projectName: 'CRM Implementation', 
          description: 'Implementation of the new CRM system for internal use.', 
          status: 'ACTIVE' as any, priority: 'HIGH' as any, type: 'INTERNAL' as any, 
          health: 'ON_TRACK' as any, startDate: '2023-01-01', plannedEndDate: '2023-12-31', 
          completionPercentage: 45, clientName: 'Internal', projectManagerName: 'Alice Smith',
          estimatedBudget: 50000, actualBudget: 25000,
          createdAt: new Date().toISOString(), updatedAt: new Date().toISOString()
        });
      } finally {
        setLoading(false);
      }
    };
    
    fetchDetails();
  }, [id]);

  useEffect(() => {
    if (activeTab === 'Activity' && id) {
      const fetchActivities = async () => {
        try {
          const response = await axios.get(`/api/projects/${id}/activities`);
          setActivities(response.data);
        } catch (error) {
          // Fallback
          setActivities([
            { id: 1, action: 'Project Created', user: 'System', timestamp: '2023-01-01T10:00:00Z' },
            { id: 2, action: 'Status changed to ACTIVE', user: 'Alice Smith', timestamp: '2023-01-05T14:30:00Z' },
            { id: 3, action: 'Task "Database Design" completed', user: 'Bob Jones', timestamp: '2023-02-15T09:15:00Z' }
          ]);
        }
      };
      fetchActivities();
    }
  }, [activeTab, id]);

  if (loading) return <div className="p-6">Loading project details...</div>;
  if (!project) return <div className="p-6">Project not found</div>;

  return (
    <div className="bg-crm-background min-h-screen flex flex-col">
      <div className="bg-crm-card border-b border-crm-border border-crm-border px-6 py-4">
        <button 
          onClick={() => navigate('/projects')}
          className="flex items-center text-sm text-crm-muted hover:text-crm-primary mb-4"
        >
          <ArrowLeft size={16} className="mr-1" /> Back to Projects
        </button>
        
        <div className="flex justify-between items-start">
          <div>
            <div className="flex items-center space-x-3 mb-1">
              <h1 className="text-2xl font-bold text-crm-text">{project.projectName}</h1>
              <span className="px-2 py-1 bg-green-100 text-green-800 text-xs font-semibold rounded-full">
                {project.status}
              </span>
            </div>
            <p className="text-crm-muted text-sm">{project.projectCode}</p>
          </div>
        </div>
      </div>

      <div className="px-6 border-b border-crm-border border-crm-border bg-crm-card">
        <nav className="flex space-x-6 overflow-x-auto">
          {TABS.map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`py-4 px-1 text-sm font-medium whitespace-nowrap border-b border-crm-border-2 transition-colors ${
                activeTab === tab 
                  ? 'border-b border-crm-borderlue-500 text-crm-primary' 
                  : 'border-transparent text-crm-muted hover:text-crm-text hover:border-crm-border'
              }`}
            >
              {tab}
            </button>
          ))}
        </nav>
      </div>

      <div className="p-6 flex-grow">
        {activeTab === 'Overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-crm-card p-6 rounded-lg shadow-sm border">
                <h3 className="text-lg font-semibold mb-4 text-crm-text">Project Description</h3>
                <p className="text-crm-text-secondary">{project.description || 'No description provided.'}</p>
              </div>
              
              <div className="bg-crm-card p-6 rounded-lg shadow-sm border">
                <h3 className="text-lg font-semibold mb-4 text-crm-text">Progress</h3>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-crm-text-secondary">Completion</span>
                  <span className="text-sm font-medium">{project.completionPercentage}%</span>
                </div>
                <div className="w-full bg-crm-surface rounded-full h-2.5">
                  <div 
                    className="bg-crm-primary h-2.5 rounded-full" 
                    style={{ width: `${project.completionPercentage}%` }}
                  ></div>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div className="bg-crm-card p-6 rounded-lg shadow-sm border">
                <h3 className="text-lg font-semibold mb-4 text-crm-text">Details</h3>
                <ul className="space-y-4">
                  <li className="flex items-start">
                    <User size={18} className="text-crm-muted mr-3 mt-0.5" />
                    <div>
                      <p className="text-xs text-crm-muted">Project Manager</p>
                      <p className="text-sm font-medium">{project.projectManagerName || 'Unassigned'}</p>
                    </div>
                  </li>
                  <li className="flex items-start">
                    <Tag size={18} className="text-crm-muted mr-3 mt-0.5" />
                    <div>
                      <p className="text-xs text-crm-muted">Client</p>
                      <p className="text-sm font-medium">{project.clientName || 'N/A'}</p>
                    </div>
                  </li>
                  <li className="flex items-start">
                    <Calendar size={18} className="text-crm-muted mr-3 mt-0.5" />
                    <div>
                      <p className="text-xs text-crm-muted">Timeline</p>
                      <p className="text-sm font-medium">{project.startDate} to {project.plannedEndDate}</p>
                    </div>
                  </li>
                  <li className="flex items-start">
                    <DollarSign size={18} className="text-crm-muted mr-3 mt-0.5" />
                    <div>
                      <p className="text-xs text-crm-muted">Budget</p>
                      <p className="text-sm font-medium">
                        ${project.actualBudget || 0} / ${project.estimatedBudget || 0}
                      </p>
                    </div>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'Activity' && (
          <div className="bg-crm-card p-6 rounded-lg shadow-sm border border-crm-border max-w-3xl">
            <h3 className="text-lg font-semibold mb-6 text-crm-text">Activity Timeline</h3>
            <div className="relative border-l border-crm-border border-crm-border ml-3 space-y-6">
              {activities.map((act) => (
                <div key={act.id} className="mb-6 ml-6 relative">
                  <span className="absolute -left-8 flex items-center justify-center w-4 h-4 bg-crm-primary/20 rounded-full ring-4 ring-white">
                    <Clock size={10} className="text-crm-primary" />
                  </span>
                  <div className="flex flex-col">
                    <span className="text-sm font-medium text-crm-text">{act.action}</span>
                    <span className="text-xs text-crm-muted">{act.user} &bull; {new Date(act.timestamp).toLocaleString()}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'Team' && id && project && (
          <ProjectTeamTab projectId={Number(id)} projectName={project.projectName} />
        )}

        {activeTab === 'Milestones' && id && project && (
          <ProjectMilestonesTab 
            projectId={Number(id)} 
            projectStartDate={project.startDate}
            projectEndDate={project.plannedEndDate}
          />
        )}

        {activeTab === 'Issues' && id && (
          <IssueTracker projectId={id} />
        )}

        {activeTab !== 'Overview' && activeTab !== 'Activity' && activeTab !== 'Team' && activeTab !== 'Milestones' && activeTab !== 'Issues' && (
          <div className="bg-crm-card p-12 rounded-lg shadow-sm border border-crm-border text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-crm-primary/10 mb-4">
              <Clock size={32} className="text-crm-primary" />
            </div>
            <h3 className="text-xl font-semibold text-crm-text mb-2">{activeTab}</h3>
            <p className="text-crm-muted">This feature is coming soon.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProjectDetailsPage;
