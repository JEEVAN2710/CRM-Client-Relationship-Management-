import React from 'react';
import { Search, Filter, LayoutGrid, LayoutList, Columns, Settings, Plus } from 'lucide-react';

interface KanbanToolbarProps {
  onSearch: (query: string) => void;
  viewMode: 'board' | 'list' | 'swimlane';
  onViewChange: (mode: 'board' | 'list' | 'swimlane') => void;
  onNewTask: () => void;
}

export const KanbanToolbar: React.FC<KanbanToolbarProps> = ({
  onSearch,
  viewMode,
  onViewChange,
  onNewTask
}) => {
  return (
    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-4 bg-crm-surface border-b border-crm-border gap-4">
      <div className="flex-1 flex items-center max-w-md w-full relative">
        <Search className="w-5 h-5 absolute left-3 text-crm-muted" />
        <input 
          type="text" 
          placeholder="Search by ID, name, or assignee..." 
          onChange={(e) => onSearch(e.target.value)}
          className="w-full bg-crm-card border border-crm-border text-crm-text text-sm rounded-lg pl-10 pr-4 py-2 focus:outline-none focus:ring-2 focus:ring-crm-primary focus:border-transparent placeholder-crm-muted"
        />
      </div>

      <div className="flex items-center space-x-3 w-full sm:w-auto">
        <div className="flex items-center space-x-1 bg-crm-card p-1 rounded-lg border border-crm-border">
          <button 
            title="Board View"
            onClick={() => onViewChange('board')}
            className={`p-1.5 rounded-md transition-colors ${viewMode === 'board' ? 'bg-crm-primary text-white shadow-sm' : 'text-crm-muted hover:text-crm-text hover:bg-crm-surface/50'}`}
          >
            <Columns className="w-4 h-4" />
          </button>
          <button 
            title="List View"
            onClick={() => onViewChange('list')}
            className={`p-1.5 rounded-md transition-colors ${viewMode === 'list' ? 'bg-crm-primary text-white shadow-sm' : 'text-crm-muted hover:text-crm-text hover:bg-crm-surface/50'}`}
          >
            <LayoutList className="w-4 h-4" />
          </button>
          <button 
            title="Swimlane View"
            onClick={() => onViewChange('swimlane')}
            className={`p-1.5 rounded-md transition-colors ${viewMode === 'swimlane' ? 'bg-crm-primary text-white shadow-sm' : 'text-crm-muted hover:text-crm-text hover:bg-crm-surface/50'}`}
          >
            <LayoutGrid className="w-4 h-4" />
          </button>
        </div>

        <div className="h-6 w-px bg-crm-border"></div>

        <button className="flex items-center px-3 py-2 text-sm font-medium text-crm-text bg-crm-card border border-crm-border rounded-lg hover:bg-crm-surface hover:text-crm-primary transition-colors">
          <Filter className="w-4 h-4 mr-2" />
          Filters
        </button>

        <button className="p-2 text-crm-muted hover:text-crm-primary bg-crm-card border border-crm-border rounded-lg hover:bg-crm-surface transition-colors">
          <Settings className="w-4 h-4" />
        </button>

        <button 
          onClick={onNewTask}
          className="flex items-center px-4 py-2 text-sm font-medium text-white bg-crm-primary rounded-lg hover:bg-crm-primary-hover focus:ring-4 focus:ring-crm-primary/20 transition-all shadow-lg shadow-crm-primary/20"
        >
          <Plus className="w-4 h-4 mr-1.5" />
          New Task
        </button>
      </div>
    </div>
  );
};
