import React, { useState } from 'react';
import { X, MessageSquare, Paperclip, Clock, User, Tag, AlertCircle } from 'lucide-react';
import { ProjectIssue, IssueStatus } from '../types/issue.types';

interface IssueDetailsDrawerProps {
  issue: ProjectIssue | null;
  isOpen: boolean;
  onClose: () => void;
  onStatusChange: (issueId: string, status: IssueStatus) => void;
  onAddComment: (issueId: string, content: string) => void;
}

export const IssueDetailsDrawer: React.FC<IssueDetailsDrawerProps> = ({ 
  issue, isOpen, onClose, onStatusChange, onAddComment 
}) => {
  const [commentText, setCommentText] = useState('');

  if (!isOpen || !issue) return null;

  const handleAddComment = () => {
    if (commentText.trim()) {
      onAddComment(issue.id, commentText);
      setCommentText('');
    }
  };

  return (
    <div className={`fixed inset-y-0 right-0 w-[500px] bg-white shadow-2xl transform transition-transform duration-300 z-40 ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
      <div className="h-full flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-start">
          <div>
            <div className="text-sm text-gray-500 mb-1">{issue.issueCode}</div>
            <h2 className="text-xl font-semibold text-gray-900">{issue.title}</h2>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 bg-gray-100 rounded-full p-1">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          <div className="grid grid-cols-2 gap-4 mb-6 text-sm">
            <div>
              <span className="block text-gray-500 mb-1">Status</span>
              <select 
                value={issue.status}
                onChange={(e) => onStatusChange(issue.id, e.target.value as IssueStatus)}
                className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-indigo-500 focus:border-indigo-500 block w-full p-2"
              >
                {Object.values(IssueStatus).map(status => (
                  <option key={status} value={status}>{status}</option>
                ))}
              </select>
            </div>
            <div>
              <span className="block text-gray-500 mb-1">Assignee</span>
              <div className="flex items-center p-2 bg-gray-50 rounded border border-gray-200">
                <User className="w-4 h-4 text-gray-400 mr-2" />
                <span>{issue.assigneeName || 'Unassigned'}</span>
              </div>
            </div>
            <div>
              <span className="block text-gray-500 mb-1">Type</span>
              <div className="flex items-center p-2 bg-gray-50 rounded border border-gray-200">
                <Tag className="w-4 h-4 text-gray-400 mr-2" />
                <span>{issue.type}</span>
              </div>
            </div>
            <div>
              <span className="block text-gray-500 mb-1">Priority</span>
              <div className="flex items-center p-2 bg-gray-50 rounded border border-gray-200">
                <AlertCircle className="w-4 h-4 text-gray-400 mr-2" />
                <span>{issue.priority}</span>
              </div>
            </div>
          </div>

          <div className="mb-6">
            <h3 className="text-sm font-medium text-gray-900 mb-2">Description</h3>
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-100 text-sm text-gray-700 whitespace-pre-wrap">
              {issue.description || 'No description provided.'}
            </div>
          </div>

          {/* Environment details if bug */}
          {(issue.environment || issue.browser || issue.os) && (
            <div className="mb-6 bg-yellow-50 p-4 rounded-lg border border-yellow-100">
              <h3 className="text-sm font-medium text-yellow-800 mb-2">Environment Details</h3>
              <ul className="text-sm text-yellow-700 space-y-1">
                {issue.environment && <li><span className="font-medium">Env:</span> {issue.environment}</li>}
                {issue.browser && <li><span className="font-medium">Browser:</span> {issue.browser}</li>}
                {issue.os && <li><span className="font-medium">OS:</span> {issue.os}</li>}
              </ul>
            </div>
          )}

          {/* Comments Section */}
          <div className="mb-6">
            <h3 className="text-sm font-medium text-gray-900 mb-4 flex items-center">
              <MessageSquare className="w-4 h-4 mr-2" /> Comments
            </h3>
            
            <div className="space-y-4 mb-4">
              {issue.comments?.length > 0 ? (
                issue.comments.map(comment => (
                  <div key={comment.id} className="flex space-x-3">
                    <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold flex-shrink-0">
                      {comment.authorName.substring(0, 2).toUpperCase()}
                    </div>
                    <div className="bg-gray-50 p-3 rounded-lg border border-gray-100 flex-1">
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-xs font-medium text-gray-900">{comment.authorName}</span>
                        <span className="text-xs text-gray-500">
                          {new Date(comment.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-sm text-gray-700">{comment.content}</p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-gray-500 italic">No comments yet.</p>
              )}
            </div>

            <div className="mt-4">
              <textarea
                rows={3}
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                className="w-full border border-gray-300 rounded-lg shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-sm"
                placeholder="Add a comment..."
              />
              <div className="mt-2 flex justify-end">
                <button
                  onClick={handleAddComment}
                  disabled={!commentText.trim()}
                  className="bg-indigo-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-indigo-700 disabled:opacity-50"
                >
                  Post Comment
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
