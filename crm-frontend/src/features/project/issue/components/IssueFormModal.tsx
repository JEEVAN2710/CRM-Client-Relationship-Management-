import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { IssueType, IssuePriority, IssueSeverity, ProjectIssueRequest, ProjectIssue } from '../types/issue.types';

interface IssueFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: ProjectIssueRequest) => void;
  initialData?: ProjectIssue;
}

export const IssueFormModal: React.FC<IssueFormModalProps> = ({ isOpen, onClose, onSubmit, initialData }) => {
  const [formData, setFormData] = useState<ProjectIssueRequest>({
    title: '',
    description: '',
    type: IssueType.BUG,
    priority: IssuePriority.NORMAL,
    severity: IssueSeverity.MEDIUM,
  });

  useEffect(() => {
    if (initialData) {
      setFormData({
        title: initialData.title,
        description: initialData.description,
        type: initialData.type,
        priority: initialData.priority,
        severity: initialData.severity,
        environment: initialData.environment || '',
        browser: initialData.browser || '',
        os: initialData.os || '',
        stepsToReproduce: initialData.stepsToReproduce || '',
        expectedResult: initialData.expectedResult || '',
        actualResult: initialData.actualResult || '',
        assigneeId: initialData.assigneeId || '',
        sprintId: initialData.sprintId || '',
        taskId: initialData.taskId || '',
        milestoneId: initialData.milestoneId || '',
        dueDate: initialData.dueDate || '',
      });
    } else {
      setFormData({
        title: '',
        description: '',
        type: IssueType.BUG,
        priority: IssuePriority.NORMAL,
        severity: IssueSeverity.MEDIUM,
      });
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div className="fixed inset-0 transition-opacity" aria-hidden="true" onClick={onClose}>
          <div className="absolute inset-0 bg-gray-500 opacity-75"></div>
        </div>

        <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

        <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-3xl sm:w-full">
          <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
            <div className="flex justify-between items-center mb-5">
              <h3 className="text-lg leading-6 font-medium text-gray-900">
                {initialData ? 'Edit Issue' : 'Create New Issue'}
              </h3>
              <button onClick={onClose} className="text-gray-400 hover:text-gray-500">
                <X className="h-6 w-6" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="title" className="block text-sm font-medium text-gray-700">Title <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  name="title"
                  id="title"
                  required
                  value={formData.title}
                  onChange={handleChange}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  placeholder="Summarize the issue"
                />
              </div>

              <div>
                <label htmlFor="description" className="block text-sm font-medium text-gray-700">Description <span className="text-red-500">*</span></label>
                <textarea
                  name="description"
                  id="description"
                  required
                  rows={4}
                  value={formData.description}
                  onChange={handleChange}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  placeholder="Provide detailed description"
                />
              </div>

              <div className="grid grid-cols-1 gap-y-4 gap-x-4 sm:grid-cols-3">
                <div>
                  <label htmlFor="type" className="block text-sm font-medium text-gray-700">Issue Type</label>
                  <select
                    name="type"
                    id="type"
                    value={formData.type}
                    onChange={handleChange}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  >
                    {Object.values(IssueType).map(type => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="priority" className="block text-sm font-medium text-gray-700">Priority</label>
                  <select
                    name="priority"
                    id="priority"
                    value={formData.priority}
                    onChange={handleChange}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  >
                    {Object.values(IssuePriority).map(priority => (
                      <option key={priority} value={priority}>{priority}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="severity" className="block text-sm font-medium text-gray-700">Severity</label>
                  <select
                    name="severity"
                    id="severity"
                    value={formData.severity}
                    onChange={handleChange}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  >
                    {Object.values(IssueSeverity).map(severity => (
                      <option key={severity} value={severity}>{severity}</option>
                    ))}
                  </select>
                </div>
              </div>

              {formData.type === IssueType.BUG && (
                <>
                  <div className="grid grid-cols-1 gap-y-4 gap-x-4 sm:grid-cols-3">
                    <div>
                      <label htmlFor="environment" className="block text-sm font-medium text-gray-700">Environment</label>
                      <input
                        type="text"
                        name="environment"
                        id="environment"
                        value={formData.environment || ''}
                        onChange={handleChange}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                        placeholder="e.g. Production, Staging"
                      />
                    </div>
                    <div>
                      <label htmlFor="browser" className="block text-sm font-medium text-gray-700">Browser</label>
                      <input
                        type="text"
                        name="browser"
                        id="browser"
                        value={formData.browser || ''}
                        onChange={handleChange}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                        placeholder="e.g. Chrome 114"
                      />
                    </div>
                    <div>
                      <label htmlFor="os" className="block text-sm font-medium text-gray-700">OS</label>
                      <input
                        type="text"
                        name="os"
                        id="os"
                        value={formData.os || ''}
                        onChange={handleChange}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                        placeholder="e.g. Windows 11"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label htmlFor="stepsToReproduce" className="block text-sm font-medium text-gray-700">Steps to Reproduce</label>
                    <textarea
                      name="stepsToReproduce"
                      id="stepsToReproduce"
                      rows={3}
                      value={formData.stepsToReproduce || ''}
                      onChange={handleChange}
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    />
                  </div>
                  
                  <div className="grid grid-cols-1 gap-y-4 gap-x-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="expectedResult" className="block text-sm font-medium text-gray-700">Expected Result</label>
                      <textarea
                        name="expectedResult"
                        id="expectedResult"
                        rows={2}
                        value={formData.expectedResult || ''}
                        onChange={handleChange}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="actualResult" className="block text-sm font-medium text-gray-700">Actual Result</label>
                      <textarea
                        name="actualResult"
                        id="actualResult"
                        rows={2}
                        value={formData.actualResult || ''}
                        onChange={handleChange}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                      />
                    </div>
                  </div>
                </>
              )}

              <div className="grid grid-cols-1 gap-y-4 gap-x-4 sm:grid-cols-2">
                 <div>
                  <label htmlFor="dueDate" className="block text-sm font-medium text-gray-700">Due Date</label>
                  <input
                    type="date"
                    name="dueDate"
                    id="dueDate"
                    value={formData.dueDate || ''}
                    onChange={handleChange}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  />
                </div>
                 <div>
                  <label htmlFor="assigneeId" className="block text-sm font-medium text-gray-700">Assignee (Mock)</label>
                  <select
                    name="assigneeId"
                    id="assigneeId"
                    value={formData.assigneeId || ''}
                    onChange={handleChange}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  >
                    <option value="">Unassigned</option>
                    <option value="user1">John Doe</option>
                    <option value="user2">Jane Smith</option>
                  </select>
                </div>
              </div>

              <div className="mt-5 sm:mt-6 sm:flex sm:flex-row-reverse">
                <button
                  type="submit"
                  className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:ml-3 sm:w-auto sm:text-sm"
                >
                  {initialData ? 'Save Changes' : 'Create Issue'}
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:w-auto sm:text-sm"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
