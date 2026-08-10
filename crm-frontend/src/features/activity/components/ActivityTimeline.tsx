import React, { useEffect, useState } from 'react';
import { Activity, EntityType } from '../types';
import { activityApi } from '../api/activityApi';
import { 
  Building, 
  User, 
  UserPlus, 
  Briefcase, 
  CheckSquare, 
  Edit, 
  Trash, 
  RefreshCw, 
  CheckCircle, 
  XCircle, 
  Award, 
  Star,
  LogIn,
  LogOut,
  UserCheck,
  RotateCcw,
  Clock,
  Filter
} from 'lucide-react';

interface ActivityTimelineProps {
  entityType?: EntityType;
  entityId?: number;
  userId?: number;
  global?: boolean;
}

export const ActivityTimeline: React.FC<ActivityTimelineProps> = ({ 
  entityType, 
  entityId, 
  userId, 
  global = false 
}) => {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [filterType, setFilterType] = useState<string>('');

  const loadActivities = async (pageIndex: number, overrideFilter?: string) => {
    try {
      setLoading(true);
      const activeFilter = overrideFilter !== undefined ? overrideFilter : filterType;
      
      let response;
      if (global) {
        if (activeFilter) {
           response = await activityApi.searchActivities({ activityType: activeFilter as any }, pageIndex, 10);
        } else {
           response = await activityApi.getAllActivities(pageIndex, 10);
        }
      } else if (entityType && entityId) {
        response = await activityApi.getEntityActivities(entityType, entityId, pageIndex, 10);
      } else if (userId) {
        response = await activityApi.getUserActivities(userId, pageIndex, 10);
      } else {
        return;
      }
      
      setActivities(response.content);
      setTotalPages(response.totalPages || 1);
    } catch (error) {
      console.error('Failed to load activities', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setPage(0);
    loadActivities(0);
  }, [entityType, entityId, userId, global, filterType]);

  // Replaced loadMore with inline pagination handlers below

  const getIcon = (iconName: string, severity: string) => {
    let colorClass = 'text-crm-muted';
    let bgClass = 'bg-crm-surface';
    
    switch(severity) {
      case 'SUCCESS': colorClass = 'text-crm-success'; bgClass = 'bg-crm-success/10'; break;
      case 'WARNING': colorClass = 'text-crm-warning'; bgClass = 'bg-crm-warning/10'; break;
      case 'ERROR': colorClass = 'text-crm-danger'; bgClass = 'bg-crm-danger/10'; break;
      case 'INFO': colorClass = 'text-crm-primary'; bgClass = 'bg-crm-primary/10'; break;
    }

    const iconProps = { size: 18, className: colorClass };
    let IconComponent = Clock;

    switch(iconName) {
      case 'building': IconComponent = Building; break;
      case 'user': IconComponent = User; break;
      case 'user-plus': IconComponent = UserPlus; break;
      case 'briefcase': IconComponent = Briefcase; break;
      case 'check-square': IconComponent = CheckSquare; break;
      case 'edit': IconComponent = Edit; break;
      case 'trash': IconComponent = Trash; break;
      case 'refresh-cw': IconComponent = RefreshCw; break;
      case 'check-circle': IconComponent = CheckCircle; break;
      case 'x-circle': IconComponent = XCircle; break;
      case 'award': IconComponent = Award; break;
      case 'star': IconComponent = Star; break;
      case 'log-in': IconComponent = LogIn; break;
      case 'log-out': IconComponent = LogOut; break;
      case 'user-check': IconComponent = UserCheck; break;
      case 'rotate-ccw': IconComponent = RotateCcw; break;
    }

    return (
      <div className={`p-2 rounded-full ${bgClass} ring-4 ring-crm-surface relative z-10`}>
        <IconComponent {...iconProps} />
      </div>
    );
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return new Intl.DateTimeFormat('en-US', {
      month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
    }).format(date);
  };

  return (
    <div className="flex flex-col h-full w-full">
      {global && (
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-lg font-semibold text-crm-text">Activity Timeline</h2>
          <div className="flex items-center gap-2">
            <Filter size={16} className="text-crm-muted" />
            <select 
              className="bg-crm-surface border border-crm-border rounded-lg text-sm px-3 py-1.5 text-crm-text outline-none focus:border-crm-primary"
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
            >
              <option value="">All Activities</option>
              <option value="CREATE">Creates</option>
              <option value="UPDATE">Updates</option>
              <option value="DELETE">Deletions</option>
              <option value="STATUS_CHANGE">Status Changes</option>
              <option value="ASSIGN">Assignments</option>
            </select>
          </div>
        </div>
      )}
      
      <div className="relative pl-4 border-l border-crm-border ml-8 space-y-6 flex-1 pb-8">
        {activities.map((activity) => (
          <div key={activity.id} className="relative flex items-start gap-4 group">
            <div className="absolute -left-[37px] top-1">
              {getIcon(activity.icon, activity.severity)}
            </div>
            
            <div className="flex-1 min-w-0 bg-crm-surface p-4 rounded-xl border border-crm-border group-hover:border-crm-primary/30 transition-colors">
              <div className="flex justify-between items-start gap-2 mb-1">
                <h4 className="text-crm-text font-medium text-sm break-words flex-1">{activity.title}</h4>
                <span className="text-xs text-crm-muted flex-shrink-0 mt-0.5">{formatDate(activity.createdAt)}</span>
              </div>
              <p className="text-sm text-crm-muted mb-3 break-words">{activity.description}</p>
              
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 text-crm-muted min-w-0">
                  <div className="w-5 h-5 flex-shrink-0 rounded-full bg-crm-card flex items-center justify-center text-[10px] text-crm-primary border border-crm-primary/20">
                    {activity.performedByUserName?.charAt(0).toUpperCase() || '?'}
                  </div>
                  <span className="truncate">{activity.performedByUserName || 'System'}</span>
                </div>
                {global && (
                  <span className="px-2 py-0.5 flex-shrink-0 rounded bg-crm-card border border-crm-border text-crm-muted truncate max-w-full">
                    {activity.entityType} • {activity.activityCode || `#${activity.entityId}`}
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}
        
        {loading && (
          <div className="flex justify-center py-4">
            <RefreshCw className="animate-spin text-crm-primary" size={20} />
          </div>
        )}
        
        {!loading && activities.length === 0 && (
          <div className="text-center py-8 text-crm-muted text-sm">
            No activities found.
          </div>
        )}
        
        {!loading && totalPages > 1 && (
          <div className="flex items-center justify-between pt-4 border-t border-crm-border mt-6 mr-4">
            <button
              onClick={() => {
                const prevPage = page - 1;
                setPage(prevPage);
                loadActivities(prevPage);
              }}
              disabled={page === 0}
              className="px-3 py-1.5 text-xs bg-crm-surface border border-crm-border text-crm-muted rounded hover:text-crm-text disabled:opacity-50 transition-colors"
            >
              Previous
            </button>
            <span className="text-xs text-crm-muted font-medium">
              Page {page + 1} of {totalPages}
            </span>
            <button
              onClick={() => {
                const nextPage = page + 1;
                setPage(nextPage);
                loadActivities(nextPage);
              }}
              disabled={page >= totalPages - 1}
              className="px-3 py-1.5 text-xs bg-crm-surface border border-crm-border text-crm-muted rounded hover:text-crm-text disabled:opacity-50 transition-colors"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
