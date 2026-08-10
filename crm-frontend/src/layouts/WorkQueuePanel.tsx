import React, { useState, useEffect, useContext } from 'react';
import { CheckSquare, Target, Handshake, ChevronRight, ChevronLeft } from 'lucide-react';
import { AuthContext } from '../features/auth/context/AuthContext';
import { api } from '../services/api';
import { useNavigate } from 'react-router-dom';
import clsx from 'clsx';

interface WorkQueueItem {
  id: string;
  taskId: number;
  taskCode: string;
  title: string;
  category: string;
  customerName: string;
  priority: string;
  status: string;
  dueDate: string;
  assignedToName: string;
  itemType?: string;
}

export const WorkQueuePanel: React.FC = () => {
  const auth = useContext(AuthContext);
  const role = auth?.currentUser?.role || 'SUPPORT';
  const navigate = useNavigate();

  const [queueItems, setQueueItems] = useState<WorkQueueItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    if (role === 'HR_MANAGER' || role === 'HR_EXECUTIVE') {
      setLoading(false);
      return;
    }

    const fetchQueue = async () => {
      setLoading(true);
      try {
        const response = await api.get('/api/workqueue');
        if (response.data?.data) {
          setQueueItems(response.data.data);
        }
      } catch (err) {
        console.warn('Failed to fetch work queue panel items', err);
      } finally {
        setLoading(false);
      }
    };

    fetchQueue();
  }, [role]);

  const handleCardClick = (item: WorkQueueItem) => {
    const itemType = (item.itemType || '').toUpperCase();
    const category = (item.category || '').toUpperCase();
    const itemId = item.taskId;

    if (itemType === 'LEAD' || category === 'LEAD' || item.id?.startsWith('lead-')) {
      navigate(`/leads/${itemId}`);
    } else if (itemType === 'DEAL' || category === 'DEAL' || item.id?.startsWith('deal-')) {
      navigate(`/deals/${itemId}`);
    } else if (itemType === 'CONTACT' || category === 'CONTACT' || item.id?.startsWith('contact-')) {
      navigate(`/contacts/${itemId}`);
    } else {
      navigate('/tasks');
    }
  };

  const getItemBadge = (item: WorkQueueItem) => {
    const itemType = (item.itemType || '').toUpperCase();
    const category = (item.category || '').toUpperCase();

    if (itemType === 'LEAD' || category === 'LEAD' || item.id?.startsWith('lead-')) {
      return (
        <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-purple-500/15 text-purple-400 border border-purple-500/20">
          <Target className="w-3 h-3" />
          Lead
        </span>
      );
    } else if (itemType === 'DEAL' || category === 'DEAL' || item.id?.startsWith('deal-')) {
      return (
        <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-400 border border-amber-500/20">
          <Handshake className="w-3 h-3" />
          Deal
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-blue-500/15 text-blue-400 border border-blue-500/20">
        <CheckSquare className="w-3 h-3" />
        Task
      </span>
    );
  };

  if (collapsed) {
    return (
      <div className="w-16 h-full bg-crm-card border-r border-crm-border flex flex-col flex-shrink-0 z-10 hidden lg:flex items-center py-4">
        <button 
          onClick={() => setCollapsed(false)}
          className="p-2 rounded-lg text-crm-muted hover:bg-crm-surface hover:text-crm-text transition-colors"
          title="Expand Work Queue"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
      </div>
    );
  }

  return (
    <div className="w-[280px] h-full bg-crm-card border-r border-crm-border flex flex-col flex-shrink-0 z-10 hidden lg:flex transition-all duration-300">
      {/* Panel Header */}
      <div className="p-4 border-b border-crm-border flex items-center justify-between">
        <div>
          <h2 className="font-semibold text-crm-text text-sm">Work Queue</h2>
          <p className="text-[10px] text-crm-muted uppercase tracking-wider">{role} SCOPED</p>
        </div>
        <button 
          onClick={() => setCollapsed(true)}
          className="p-1.5 rounded-lg text-crm-muted hover:bg-crm-surface hover:text-crm-text transition-colors"
          title="Collapse Work Queue"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {/* Panel Content */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-3 space-y-6">
        <div>
          <div className="flex items-center justify-between mb-3 px-1">
            <span className="text-xs font-semibold text-crm-muted uppercase tracking-wider flex items-center gap-1.5">
              <CheckSquare className="w-3.5 h-3.5" />
              Work Items
            </span>
            <span className="text-xs font-bold text-crm-muted bg-crm-surface px-2 py-0.5 rounded-full">
              {loading ? '…' : queueItems.length}
            </span>
          </div>

          {loading ? (
            <div className="space-y-2">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="bg-crm-surface p-3 rounded-lg border border-crm-border animate-pulse">
                  <div className="h-3 bg-crm-border rounded w-3/4 mb-2" />
                  <div className="h-3 bg-crm-border rounded w-1/2" />
                </div>
              ))}
            </div>
          ) : queueItems.length === 0 ? (
            <div className="text-center py-4 text-xs text-crm-muted border border-dashed border-crm-border rounded-lg">
              No active queue items
            </div>
          ) : (
            <div className="space-y-2">
              {queueItems.map(item => (
                <div
                  key={item.id}
                  onClick={() => handleCardClick(item)}
                  className="bg-crm-surface p-3 rounded-lg border border-crm-border hover:border-crm-primary/50 cursor-pointer transition-colors group"
                >
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <p className="text-xs font-semibold text-crm-text line-clamp-2 group-hover:text-crm-primary transition-colors">
                      {item.title}
                    </p>
                    {getItemBadge(item)}
                  </div>
                  <div className="text-[11px] text-crm-muted mb-2 truncate">
                    {item.customerName}
                  </div>
                  <div className="flex items-center justify-between text-[10px]">
                    <span
                      className={clsx(
                        'px-2 py-0.5 rounded font-bold uppercase',
                        item.priority === 'urgent' || item.priority === 'high'
                          ? 'bg-red-500/15 text-red-400'
                          : item.priority === 'medium'
                          ? 'bg-amber-500/15 text-amber-400'
                          : 'bg-crm-border text-crm-text',
                      )}
                    >
                      {item.priority}
                    </span>
                    <span className="text-crm-muted">{item.dueDate}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
