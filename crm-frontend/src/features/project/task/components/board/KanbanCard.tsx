import React from 'react';
import { Draggable } from '@hello-pangea/dnd';
import { ProjectTask } from '../../types';
import { Clock, MessageSquare, CheckSquare, Edit2, UserPlus, PlayCircle, CheckCircle } from 'lucide-react';

interface KanbanCardProps {
  task: ProjectTask;
  index: number;
  onClick: (task: ProjectTask) => void;
}

export const KanbanCard: React.FC<KanbanCardProps> = ({ task, index, onClick }) => {
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'URGENT': return 'bg-red-500/20 text-red-400 border border-red-500/30';
      case 'HIGH': return 'bg-orange-500/20 text-orange-400 border border-orange-500/30';
      case 'MEDIUM': return 'bg-blue-500/20 text-blue-400 border border-blue-500/30';
      case 'LOW': return 'bg-gray-500/20 text-gray-400 border border-gray-500/30';
      default: return 'bg-gray-500/20 text-gray-400 border border-gray-500/30';
    }
  };

  return (
    <Draggable draggableId={task.id} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          onClick={() => onClick(task)}
          className={`group relative bg-gray-900 rounded-xl p-4 mb-3 border cursor-grab active:cursor-grabbing transition-all ${
            snapshot.isDragging 
              ? 'border-blue-500 shadow-[0_0_20px_rgba(59,130,246,0.3)] z-50 rotate-2' 
              : 'border-gray-800 shadow-sm hover:border-gray-700 hover:shadow-lg'
          }`}
          style={provided.draggableProps.style}
        >
          {/* Card Hover Actions */}
          <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity flex space-x-1 bg-gray-800/90 backdrop-blur-sm p-1 rounded-lg border border-gray-700 z-10">
            <button className="p-1.5 text-gray-400 hover:text-white hover:bg-gray-700 rounded-md transition-colors" title="Edit">
              <Edit2 className="w-3.5 h-3.5" />
            </button>
            <button className="p-1.5 text-gray-400 hover:text-white hover:bg-gray-700 rounded-md transition-colors" title="Assign">
              <UserPlus className="w-3.5 h-3.5" />
            </button>
            <button className="p-1.5 text-gray-400 hover:text-blue-400 hover:bg-gray-700 rounded-md transition-colors" title="Start Task">
              <PlayCircle className="w-3.5 h-3.5" />
            </button>
            <button className="p-1.5 text-gray-400 hover:text-green-400 hover:bg-gray-700 rounded-md transition-colors" title="Complete">
              <CheckCircle className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex justify-between items-start mb-3">
            <div className="flex space-x-2">
              <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-gray-800 text-gray-400 border border-gray-700">
                {task.id.slice(0, 6)}
              </span>
              <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${getPriorityColor(task.priority)}`}>
                {task.priority}
              </span>
            </div>
          </div>
          
          <h4 className="text-sm font-semibold text-gray-100 mb-2 leading-relaxed">
            {task.title}
          </h4>
          
          {task.description && (
            <p className="text-xs text-gray-400 mb-4 line-clamp-2">
              {task.description}
            </p>
          )}
          
          <div className="flex items-center justify-between mt-auto pt-3 border-t border-gray-800">
            <div className="flex items-center space-x-3 text-gray-400">
              {task.dueDate && (
                <div className="flex items-center text-xs bg-gray-800 px-1.5 py-1 rounded" title="Due Date">
                  <Clock className="w-3 h-3 mr-1" />
                  <span>{new Date(task.dueDate).toLocaleDateString(undefined, {month: 'short', day: 'numeric'})}</span>
                </div>
              )}
              <div className="flex items-center text-xs" title="Comments">
                <MessageSquare className="w-3 h-3 mr-1" />
                <span>0</span>
              </div>
              <div className="flex items-center text-xs" title="Checklist items">
                <CheckSquare className="w-3 h-3 mr-1" />
                <span>0/0</span>
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              {task.assigneeId ? (
                <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-medium text-[10px] ring-2 ring-gray-900" title={task.assigneeId}>
                  {task.assigneeId.substring(0, 2).toUpperCase()}
                </div>
              ) : (
                <div className="w-7 h-7 rounded-full bg-gray-800 border border-gray-700 flex items-center justify-center text-gray-500">
                  <UserPlus className="w-3.5 h-3.5" />
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </Draggable>
  );
};
