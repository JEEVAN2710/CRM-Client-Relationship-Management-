import React, { useState } from 'react';
import { ProjectTask } from '../types';
import { X, Clock, User, Calendar, Paperclip, MessageSquare, Activity, CheckSquare, Link, CornerDownRight } from 'lucide-react';

interface ProjectTaskDetailModalProps {
  task: ProjectTask;
  isOpen: boolean;
  onClose: () => void;
}

type TabType = 'overview' | 'checklist' | 'comments' | 'attachments' | 'timelogs' | 'timeline' | 'dependencies';

export const ProjectTaskDetailModal: React.FC<ProjectTaskDetailModalProps> = ({ task, isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<TabType>('overview');

  if (!isOpen) return null;

  const renderTabContent = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-sm font-medium text-gray-500 mb-2 uppercase tracking-wider">Description</h3>
              <div className="bg-gray-50 p-4 rounded-lg border border-gray-100 text-gray-700 min-h-[100px]">
                {task.description || <span className="text-gray-400 italic">No description provided.</span>}
              </div>
            </div>
            
            {task.subtasks && task.subtasks.length > 0 && (
              <div>
                <h3 className="text-sm font-medium text-gray-500 mb-2 uppercase tracking-wider">Subtasks</h3>
                <div className="bg-white border border-gray-200 rounded-lg overflow-hidden shadow-sm">
                  {task.subtasks.map((subtask, index) => (
                    <div key={subtask.id} className={`flex items-center p-3 ${index !== 0 ? 'border-t border-gray-100' : ''} hover:bg-gray-50 transition-colors`}>
                      <CornerDownRight className="w-4 h-4 text-gray-400 mr-2" />
                      <div className="w-5 h-5 rounded border border-gray-300 flex items-center justify-center mr-3 bg-white">
                        {subtask.status === 'COMPLETED' && <CheckSquare className="w-4 h-4 text-blue-600" />}
                      </div>
                      <span className={`text-sm font-medium ${subtask.status === 'COMPLETED' ? 'text-gray-400 line-through' : 'text-gray-700'}`}>{subtask.title}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        );
      case 'checklist':
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-800">Checklist</h3>
            <div className="space-y-2">
              {[1, 2, 3].map(i => (
                <div key={i} className="flex items-center space-x-3 p-2 hover:bg-gray-50 rounded-md transition-colors border border-transparent hover:border-gray-200">
                  <input type="checkbox" className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500" />
                  <span className="text-gray-700">Checklist item {i}</span>
                </div>
              ))}
            </div>
            <button className="text-sm text-blue-600 hover:text-blue-700 font-medium">+ Add Item</button>
          </div>
        );
      case 'comments':
        return (
          <div className="flex flex-col h-full">
            <div className="flex-1 overflow-auto space-y-4 mb-4">
              {[1, 2].map(i => (
                <div key={i} className="flex space-x-3">
                  <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold shrink-0 mt-1">U{i}</div>
                  <div className="flex-1 bg-gray-50 rounded-lg p-3 border border-gray-200">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-sm font-semibold text-gray-800">User {i}</span>
                      <span className="text-xs text-gray-500">2 hours ago</span>
                    </div>
                    <p className="text-sm text-gray-700">This is a mock comment with some rich text features maybe? 👍</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-auto">
              <div className="border border-gray-300 rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-transparent transition-shadow">
                <textarea 
                  className="w-full p-3 resize-none focus:outline-none text-sm text-gray-700" 
                  placeholder="Add a comment..." 
                  rows={3}
                ></textarea>
                <div className="bg-gray-50 px-3 py-2 flex justify-between items-center border-t border-gray-200">
                   <div className="flex space-x-2 text-gray-500">
                     <button className="p-1 hover:text-gray-700 rounded"><Paperclip className="w-4 h-4" /></button>
                     <button className="p-1 hover:text-gray-700 rounded">😊</button>
                   </div>
                   <button className="px-4 py-1.5 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 transition-colors shadow-sm">
                     Comment
                   </button>
                </div>
              </div>
            </div>
          </div>
        );
      case 'attachments':
        return <div className="text-gray-500 text-center py-8">Attachments feature coming soon</div>;
      case 'timelogs':
        return <div className="text-gray-500 text-center py-8">Time logging feature coming soon</div>;
      case 'timeline':
        return <div className="text-gray-500 text-center py-8">Activity timeline feature coming soon</div>;
      case 'dependencies':
        return <div className="text-gray-500 text-center py-8">Dependencies feature coming soon</div>;
      default:
        return null;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl h-[85vh] flex flex-col overflow-hidden animate-in slide-in-from-bottom-4 duration-300">
        
        {/* Header */}
        <div className="flex justify-between items-start p-6 border-b border-gray-100 bg-white">
          <div>
            <div className="flex items-center space-x-3 mb-2">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">TASK-{task.id.substring(0,4)}</span>
              <span className={`px-2.5 py-0.5 text-xs font-semibold rounded-full bg-blue-100 text-blue-800`}>
                {task.status.replace('_', ' ')}
              </span>
              <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-gray-100 text-gray-800">
                {task.priority}
              </span>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 leading-tight">{task.title}</h2>
          </div>
          <button 
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 hover:bg-gray-100 p-2 rounded-full transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="flex flex-1 overflow-hidden">
          {/* Main Content Area */}
          <div className="flex-1 flex flex-col bg-white border-r border-gray-100">
            {/* Tabs */}
            <div className="flex px-2 border-b border-gray-100 bg-white overflow-x-auto">
              {[
                { id: 'overview', label: 'Overview', icon: <Activity className="w-4 h-4" /> },
                { id: 'checklist', label: 'Checklist', icon: <CheckSquare className="w-4 h-4" /> },
                { id: 'comments', label: 'Comments', icon: <MessageSquare className="w-4 h-4" /> },
                { id: 'attachments', label: 'Attachments', icon: <Paperclip className="w-4 h-4" /> },
                { id: 'timelogs', label: 'Time Logs', icon: <Clock className="w-4 h-4" /> },
                { id: 'dependencies', label: 'Dependencies', icon: <Link className="w-4 h-4" /> },
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as TabType)}
                  className={`flex items-center space-x-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap
                    ${activeTab === tab.id 
                      ? 'border-blue-600 text-blue-600' 
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                </button>
              ))}
            </div>

            {/* Tab Content */}
            <div className="flex-1 overflow-y-auto p-6 bg-white">
              {renderTabContent()}
            </div>
          </div>

          {/* Sidebar */}
          <div className="w-80 bg-gray-50 p-6 overflow-y-auto border-l border-gray-200 shadow-inner">
            <h3 className="text-sm font-semibold text-gray-800 mb-4 uppercase tracking-wider">Details</h3>
            
            <div className="space-y-5">
              <div>
                <label className="text-xs font-medium text-gray-500 mb-1.5 flex items-center"><User className="w-3.5 h-3.5 mr-1" /> Assignee</label>
                <div className="flex items-center bg-white p-2.5 rounded-lg border border-gray-200 shadow-sm cursor-pointer hover:border-blue-300 transition-colors">
                  <div className="w-7 h-7 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 text-xs font-bold mr-3">
                    {task.assigneeId ? task.assigneeId.substring(0, 2).toUpperCase() : '?'}
                  </div>
                  <span className="text-sm font-medium text-gray-800">{task.assigneeId || 'Unassigned'}</span>
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-gray-500 mb-1.5 flex items-center"><Calendar className="w-3.5 h-3.5 mr-1" /> Dates</label>
                <div className="bg-white rounded-lg border border-gray-200 shadow-sm divide-y divide-gray-100 overflow-hidden">
                  <div className="p-3 flex justify-between items-center hover:bg-gray-50 cursor-pointer">
                    <span className="text-xs text-gray-500">Start Date</span>
                    <span className="text-sm font-medium text-gray-800">{task.startDate ? new Date(task.startDate).toLocaleDateString() : 'None'}</span>
                  </div>
                  <div className="p-3 flex justify-between items-center hover:bg-gray-50 cursor-pointer">
                    <span className="text-xs text-gray-500">Due Date</span>
                    <span className="text-sm font-medium text-gray-800">{task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'None'}</span>
                  </div>
                </div>
              </div>
              
              <div>
                 <label className="text-xs font-medium text-gray-500 mb-1.5 flex items-center"><Activity className="w-3.5 h-3.5 mr-1" /> Story Points</label>
                 <div className="bg-white p-2.5 rounded-lg border border-gray-200 shadow-sm flex items-center cursor-pointer hover:border-blue-300 transition-colors">
                    <span className="bg-blue-100 text-blue-800 w-6 h-6 rounded flex items-center justify-center text-sm font-bold mr-2">{task.storyPoints || '-'}</span>
                    <span className="text-sm text-gray-600">Points</span>
                 </div>
              </div>
              
              <div className="pt-4 border-t border-gray-200">
                <p className="text-xs text-gray-400">Created: {new Date(task.createdAt).toLocaleString()}</p>
                <p className="text-xs text-gray-400 mt-1">Updated: {new Date(task.updatedAt).toLocaleString()}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
