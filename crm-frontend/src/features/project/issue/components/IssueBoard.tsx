import React from 'react';
import { ProjectIssue, IssueStatus, IssuePriority, IssueSeverity } from '../types/issue.types';
import { MoreVertical, MessageSquare, Paperclip, AlertCircle, Clock } from 'lucide-react';

interface IssueBoardProps {
  issues: ProjectIssue[];
  onIssueClick: (issue: ProjectIssue) => void;
  onStatusChange: (issueId: string, newStatus: IssueStatus) => void;
}

const COLUMNS = [
  { id: IssueStatus.OPEN, title: 'Open', color: 'bg-gray-100' },
  { id: IssueStatus.ASSIGNED, title: 'Assigned', color: 'bg-blue-50' },
  { id: IssueStatus.IN_PROGRESS, title: 'In Progress', color: 'bg-indigo-50' },
  { id: IssueStatus.TESTING, title: 'Testing', color: 'bg-yellow-50' },
  { id: IssueStatus.RESOLVED, title: 'Resolved', color: 'bg-green-50' },
  { id: IssueStatus.CLOSED, title: 'Closed', color: 'bg-gray-200' },
];

const priorityColors: Record<IssuePriority, string> = {
  [IssuePriority.URGENT]: 'text-red-700 bg-red-100',
  [IssuePriority.HIGH]: 'text-orange-700 bg-orange-100',
  [IssuePriority.NORMAL]: 'text-blue-700 bg-blue-100',
  [IssuePriority.LOW]: 'text-gray-700 bg-gray-100',
};

export const IssueBoard: React.FC<IssueBoardProps> = ({ issues, onIssueClick, onStatusChange }) => {
  return (
    <div className="flex space-x-4 overflow-x-auto pb-4 h-[calc(100vh-250px)]">
      {COLUMNS.map((column) => {
        const columnIssues = issues.filter((issue) => issue.status === column.id);
        
        return (
          <div key={column.id} className={`flex flex-col min-w-[300px] w-[300px] rounded-lg ${column.color} p-3`}>
            <div className="flex justify-between items-center mb-3">
              <h3 className="font-medium text-gray-700 text-sm">{column.title}</h3>
              <span className="bg-white text-gray-600 text-xs py-0.5 px-2 rounded-full font-medium">
                {columnIssues.length}
              </span>
            </div>
            
            <div className="flex-1 overflow-y-auto space-y-3">
              {columnIssues.map((issue) => (
                <div 
                  key={issue.id} 
                  className="bg-white p-3 rounded shadow-sm border border-gray-200 cursor-pointer hover:shadow-md transition-shadow"
                  onClick={() => onIssueClick(issue)}
                >
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-xs font-medium text-gray-500">{issue.issueCode}</span>
                    <button className="text-gray-400 hover:text-gray-600">
                      <MoreVertical className="w-4 h-4" />
                    </button>
                  </div>
                  
                  <h4 className="text-sm font-medium text-gray-900 mb-2 line-clamp-2">{issue.title}</h4>
                  
                  <div className="flex flex-wrap gap-2 mb-3">
                    <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${priorityColors[issue.priority]}`}>
                      {issue.priority}
                    </span>
                    {issue.severity === IssueSeverity.CRITICAL && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded font-medium text-red-700 bg-red-100 flex items-center">
                        <AlertCircle className="w-3 h-3 mr-1" /> CRITICAL
                      </span>
                    )}
                  </div>
                  
                  <div className="flex items-center justify-between text-gray-500 text-xs">
                    <div className="flex items-center space-x-3">
                      {issue.assigneeName ? (
                        <div className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-[10px]" title={issue.assigneeName}>
                          {issue.assigneeName.substring(0, 2).toUpperCase()}
                        </div>
                      ) : (
                        <div className="w-6 h-6 rounded-full bg-gray-100 border border-dashed border-gray-300 flex items-center justify-center" title="Unassigned">
                          ?
                        </div>
                      )}
                    </div>
                    
                    <div className="flex space-x-2">
                      {issue.comments?.length > 0 && (
                        <div className="flex items-center">
                          <MessageSquare className="w-3 h-3 mr-1" />
                          <span>{issue.comments.length}</span>
                        </div>
                      )}
                      {issue.attachments?.length > 0 && (
                        <div className="flex items-center">
                          <Paperclip className="w-3 h-3 mr-1" />
                          <span>{issue.attachments.length}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
};
