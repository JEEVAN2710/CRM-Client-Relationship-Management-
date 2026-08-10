import React, { useState } from 'react';
import { ProjectTask, ProjectTaskStatus } from '../types';
import { MoreHorizontal, Plus, Clock, MessageSquare, CheckSquare } from 'lucide-react';

interface ProjectTaskBoardProps {
  tasks: ProjectTask[];
  onTaskClick: (task: ProjectTask) => void;
  onStatusChange?: (taskId: string, newStatus: ProjectTaskStatus) => void;
}

const COLUMNS: { id: ProjectTaskStatus; title: string }[] = [
  { id: 'TODO', title: 'To Do' },
  { id: 'IN_PROGRESS', title: 'In Progress' },
  { id: 'IN_REVIEW', title: 'In Review' },
  { id: 'BLOCKED', title: 'Blocked' },
  { id: 'COMPLETED', title: 'Completed' },
];

export const ProjectTaskBoard: React.FC<ProjectTaskBoardProps> = ({ tasks, onTaskClick }) => {
  const [viewMode, setViewMode] = useState<'board' | 'list'>('board');

  const getTasksByStatus = (status: ProjectTaskStatus) => {
    return tasks.filter(task => task.status === status);
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'URGENT': return 'bg-red-100 text-red-800';
      case 'HIGH': return 'bg-orange-100 text-orange-800';
      case 'MEDIUM': return 'bg-blue-100 text-blue-800';
      case 'LOW': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="flex flex-col h-full bg-gray-50">
      <div className="flex justify-between items-center p-4 bg-white border-b border-gray-200">
        <h2 className="text-xl font-semibold text-gray-800">Tasks</h2>
        <div className="flex space-x-2">
          <button 
            className={`px-3 py-1.5 text-sm rounded-md transition-colors ${viewMode === 'board' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
            onClick={() => setViewMode('board')}
          >
            Board
          </button>
          <button 
            className={`px-3 py-1.5 text-sm rounded-md transition-colors ${viewMode === 'list' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
            onClick={() => setViewMode('list')}
          >
            List
          </button>
          <button className="flex items-center px-3 py-1.5 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors shadow-sm ml-4">
            <Plus className="w-4 h-4 mr-1" /> New Task
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-4">
        {viewMode === 'board' ? (
          <div className="flex space-x-4 h-full">
            {COLUMNS.map(column => (
              <div key={column.id} className="flex flex-col w-80 bg-gray-100 rounded-lg shrink-0 border border-gray-200 shadow-sm overflow-hidden">
                <div className="flex items-center justify-between px-4 py-3 bg-white border-b border-gray-200">
                  <div className="flex items-center space-x-2">
                    <h3 className="font-semibold text-gray-700">{column.title}</h3>
                    <span className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full text-xs font-medium">
                      {getTasksByStatus(column.id).length}
                    </span>
                  </div>
                  <button className="text-gray-400 hover:text-gray-600 transition-colors">
                    <MoreHorizontal className="w-5 h-5" />
                  </button>
                </div>
                
                <div className="flex-1 overflow-y-auto p-3 space-y-3">
                  {getTasksByStatus(column.id).map(task => (
                    <div 
                      key={task.id} 
                      className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 cursor-pointer hover:shadow-md hover:border-blue-300 transition-all group"
                      onClick={() => onTaskClick(task)}
                    >
                      <div className="flex justify-between items-start mb-2">
                        <span className={`text-xs font-medium px-2 py-1 rounded-md ${getPriorityColor(task.priority)}`}>
                          {task.priority}
                        </span>
                        <button className="text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity">
                           <MoreHorizontal className="w-4 h-4" />
                        </button>
                      </div>
                      <h4 className="text-sm font-medium text-gray-800 mb-2 line-clamp-2 leading-tight">{task.title}</h4>
                      {task.description && (
                         <p className="text-xs text-gray-500 mb-3 line-clamp-1">{task.description}</p>
                      )}
                      
                      <div className="flex items-center justify-between text-gray-400 text-xs pt-3 border-t border-gray-100 mt-2">
                         <div className="flex items-center space-x-3">
                           {task.dueDate && (
                             <div className="flex items-center" title="Due Date">
                               <Clock className="w-3 h-3 mr-1" />
                               <span>{new Date(task.dueDate).toLocaleDateString(undefined, {month: 'short', day: 'numeric'})}</span>
                             </div>
                           )}
                           <div className="flex items-center" title="Comments">
                             <MessageSquare className="w-3 h-3 mr-1" />
                             <span>3</span>
                           </div>
                           <div className="flex items-center" title="Checklist items">
                             <CheckSquare className="w-3 h-3 mr-1" />
                             <span>1/4</span>
                           </div>
                         </div>
                         <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-medium text-[10px] border border-blue-200">
                           {task.assigneeId ? task.assigneeId.substring(0, 2).toUpperCase() : '?'}
                         </div>
                      </div>
                    </div>
                  ))}
                  
                  <button className="flex items-center justify-center w-full py-2 border-2 border-dashed border-gray-200 rounded-lg text-gray-500 hover:border-blue-300 hover:text-blue-600 transition-colors text-sm font-medium bg-gray-50/50">
                    <Plus className="w-4 h-4 mr-1" /> Add Task
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Title</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Priority</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Assignee</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Due Date</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {tasks.map((task) => (
                  <tr key={task.id} className="hover:bg-gray-50 cursor-pointer transition-colors" onClick={() => onTaskClick(task)}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{task.title}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                        {task.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 text-xs font-medium rounded-md ${getPriorityColor(task.priority)}`}>
                        {task.priority}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {task.assigneeId || 'Unassigned'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
