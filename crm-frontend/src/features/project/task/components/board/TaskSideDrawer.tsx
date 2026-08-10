import React, { useState } from 'react';
import { ProjectTask } from '../../types';
import { X, Clock, MessageSquare, CheckSquare, Activity, Link as LinkIcon, ListTodo, Paperclip } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface TaskSideDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  task: ProjectTask | null;
}

const TABS = [
  { id: 'overview', label: 'Overview', icon: Activity },
  { id: 'checklist', label: 'Checklist', icon: CheckSquare },
  { id: 'comments', label: 'Comments', icon: MessageSquare },
  { id: 'timelogs', label: 'Time Logs', icon: Clock },
  { id: 'subtasks', label: 'Subtasks', icon: ListTodo },
  { id: 'dependencies', label: 'Dependencies', icon: LinkIcon },
];

export const TaskSideDrawer: React.FC<TaskSideDrawerProps> = ({ isOpen, onClose, task }) => {
  const [activeTab, setActiveTab] = useState('overview');

  if (!task && isOpen) return null;

  return (
    <AnimatePresence>
      {isOpen && task && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
          />
          <motion.div
            initial={{ x: '100%', boxShadow: '-20px 0 25px -5px rgba(0, 0, 0, 0.5)' }}
            animate={{ x: 0, boxShadow: '-20px 0 25px -5px rgba(0, 0, 0, 0.5)' }}
            exit={{ x: '100%', boxShadow: 'none' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed inset-y-0 right-0 w-full md:w-[600px] lg:w-[800px] bg-gray-900 text-gray-100 z-50 flex flex-col border-l border-gray-800 shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-start justify-between p-6 border-b border-gray-800 bg-gray-900/50 backdrop-blur-md">
              <div>
                <div className="flex items-center space-x-3 mb-2">
                  <span className="text-sm font-medium px-2.5 py-1 rounded-md bg-gray-800 text-gray-400 border border-gray-700">
                    {task.id}
                  </span>
                  <span className="text-sm font-medium px-2.5 py-1 rounded-md bg-blue-500/20 text-blue-400 border border-blue-500/30">
                    {task.status.replace('_', ' ')}
                  </span>
                </div>
                <h2 className="text-2xl font-bold text-white tracking-tight">{task.title}</h2>
              </div>
              <div className="flex space-x-2">
                <button className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors border border-transparent hover:border-gray-700">
                  <Paperclip className="w-5 h-5" />
                </button>
                <button 
                  onClick={onClose}
                  className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors border border-transparent hover:border-gray-700"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Tabs */}
            <div className="flex px-6 border-b border-gray-800 bg-gray-900/50 overflow-x-auto custom-scrollbar">
              {TABS.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-2 px-4 py-4 border-b-2 font-medium text-sm whitespace-nowrap transition-colors ${
                    activeTab === tab.id 
                      ? 'border-blue-500 text-blue-400' 
                      : 'border-transparent text-gray-400 hover:text-gray-200 hover:border-gray-600'
                  }`}
                >
                  <tab.icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              ))}
            </div>

            {/* Content Area */}
            <div className="flex-1 overflow-y-auto p-6 custom-scrollbar bg-gray-950">
              {activeTab === 'overview' && (
                <div className="space-y-8 animate-in fade-in duration-300">
                  {/* Description */}
                  <div className="bg-gray-900 rounded-xl p-5 border border-gray-800">
                    <h3 className="text-sm font-semibold text-gray-300 mb-3 uppercase tracking-wider">Description</h3>
                    <div className="text-gray-400 text-sm leading-relaxed whitespace-pre-wrap">
                      {task.description || 'No description provided.'}
                    </div>
                  </div>

                  {/* Details Grid */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-gray-900 rounded-xl p-4 border border-gray-800 flex items-center justify-between">
                      <span className="text-sm text-gray-500">Assignee</span>
                      <div className="flex items-center space-x-2">
                        <div className="w-6 h-6 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-[10px] font-medium">
                          {task.assigneeId ? task.assigneeId.substring(0, 2).toUpperCase() : '?'}
                        </div>
                        <span className="text-sm text-gray-200">{task.assigneeId || 'Unassigned'}</span>
                      </div>
                    </div>
                    <div className="bg-gray-900 rounded-xl p-4 border border-gray-800 flex items-center justify-between">
                      <span className="text-sm text-gray-500">Reporter</span>
                      <div className="flex items-center space-x-2">
                        <span className="text-sm text-gray-200">{task.reporterId}</span>
                      </div>
                    </div>
                    <div className="bg-gray-900 rounded-xl p-4 border border-gray-800 flex items-center justify-between">
                      <span className="text-sm text-gray-500">Due Date</span>
                      <span className="text-sm text-gray-200">
                        {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'None'}
                      </span>
                    </div>
                    <div className="bg-gray-900 rounded-xl p-4 border border-gray-800 flex items-center justify-between">
                      <span className="text-sm text-gray-500">Priority</span>
                      <span className="text-sm text-gray-200">{task.priority}</span>
                    </div>
                    <div className="bg-gray-900 rounded-xl p-4 border border-gray-800 flex items-center justify-between">
                      <span className="text-sm text-gray-500">Story Points</span>
                      <span className="text-sm font-medium px-2 py-0.5 bg-gray-800 rounded text-gray-300">
                        {task.storyPoints || '-'}
                      </span>
                    </div>
                  </div>
                </div>
              )}
              
              {activeTab !== 'overview' && (
                <div className="flex flex-col items-center justify-center h-full text-gray-500 space-y-4 animate-in fade-in duration-300">
                  <div className="w-16 h-16 bg-gray-900 rounded-full flex items-center justify-center border border-gray-800">
                    <Activity className="w-8 h-8 text-gray-600" />
                  </div>
                  <p>This tab is under construction.</p>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-gray-800 bg-gray-900 flex justify-end space-x-3">
              <button 
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-gray-300 bg-gray-800 border border-gray-700 rounded-lg hover:bg-gray-700 transition-colors"
              >
                Close
              </button>
              <button className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-500 transition-colors shadow-lg shadow-blue-500/20">
                Save Changes
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
