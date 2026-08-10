import React from 'react';
import { Droppable } from '@hello-pangea/dnd';
import { ProjectTask, ProjectTaskStatus } from '../../types';
import { KanbanCard } from './KanbanCard';
import { MoreHorizontal, Plus } from 'lucide-react';

interface KanbanColumnProps {
  id: ProjectTaskStatus;
  title: string;
  tasks: ProjectTask[];
  onTaskClick: (task: ProjectTask) => void;
}

export const KanbanColumn: React.FC<KanbanColumnProps> = ({ id, title, tasks, onTaskClick }) => {
  return (
    <div className="flex flex-col w-[320px] shrink-0">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <h3 className="font-semibold text-gray-300 text-sm">{title}</h3>
          <span className="bg-gray-800 text-gray-400 px-2 py-0.5 rounded-full text-xs font-medium border border-gray-700">
            {tasks.length}
          </span>
        </div>
        <div className="flex space-x-1">
          <button className="text-gray-500 hover:text-gray-300 p-1 hover:bg-gray-800 rounded transition-colors">
            <Plus className="w-4 h-4" />
          </button>
          <button className="text-gray-500 hover:text-gray-300 p-1 hover:bg-gray-800 rounded transition-colors">
            <MoreHorizontal className="w-4 h-4" />
          </button>
        </div>
      </div>
      
      <Droppable droppableId={id}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className={`flex-1 rounded-xl p-2 min-h-[150px] transition-colors border border-dashed ${
              snapshot.isDraggingOver 
                ? 'bg-gray-800/50 border-blue-500/50' 
                : 'bg-transparent border-transparent'
            }`}
          >
            {tasks.map((task, index) => (
              <KanbanCard 
                key={task.id} 
                task={task} 
                index={index} 
                onClick={onTaskClick} 
              />
            ))}
            {provided.placeholder}
            
            <button className="w-full flex items-center justify-center py-2.5 mt-2 rounded-lg text-gray-500 hover:bg-gray-800 hover:text-gray-300 transition-colors text-sm font-medium group">
              <Plus className="w-4 h-4 mr-1 opacity-70 group-hover:opacity-100" />
              Add Task
            </button>
          </div>
        )}
      </Droppable>
    </div>
  );
};
