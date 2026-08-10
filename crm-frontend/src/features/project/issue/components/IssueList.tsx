import React from 'react';
import { ProjectIssue, IssuePriority, IssueSeverity, IssueStatus } from '../types/issue.types';
import { AlertCircle, Clock } from 'lucide-react';

interface IssueListProps {
  issues: ProjectIssue[];
  onIssueClick: (issue: ProjectIssue) => void;
}

const statusColors: Record<IssueStatus, string> = {
  [IssueStatus.OPEN]: 'bg-gray-100 text-gray-800',
  [IssueStatus.ASSIGNED]: 'bg-blue-100 text-blue-800',
  [IssueStatus.IN_PROGRESS]: 'bg-indigo-100 text-indigo-800',
  [IssueStatus.TESTING]: 'bg-yellow-100 text-yellow-800',
  [IssueStatus.RESOLVED]: 'bg-green-100 text-green-800',
  [IssueStatus.CLOSED]: 'bg-gray-200 text-gray-800',
};

const priorityColors: Record<IssuePriority, string> = {
  [IssuePriority.URGENT]: 'text-red-700 bg-red-100',
  [IssuePriority.HIGH]: 'text-orange-700 bg-orange-100',
  [IssuePriority.NORMAL]: 'text-blue-700 bg-blue-100',
  [IssuePriority.LOW]: 'text-gray-700 bg-gray-100',
};

export const IssueList: React.FC<IssueListProps> = ({ issues, onIssueClick }) => {
  return (
    <div className="overflow-x-auto bg-white shadow-sm border border-gray-200 rounded-lg">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Issue
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Title
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Priority
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Severity
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Status
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Assignee
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Due Date
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {issues.map((issue) => (
            <tr 
              key={issue.id} 
              onClick={() => onIssueClick(issue)}
              className="hover:bg-gray-50 cursor-pointer transition-colors"
            >
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-indigo-600">
                {issue.issueCode}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                <div className="truncate max-w-xs" title={issue.title}>{issue.title}</div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${priorityColors[issue.priority]}`}>
                  {issue.priority}
                </span>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                {issue.severity === IssueSeverity.CRITICAL ? (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium text-red-700 bg-red-100">
                    <AlertCircle className="w-3 h-3 mr-1" /> CRITICAL
                  </span>
                ) : (
                  <span className="text-sm text-gray-500">{issue.severity}</span>
                )}
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusColors[issue.status]}`}>
                  {issue.status}
                </span>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                {issue.assigneeName ? (
                  <div className="flex items-center">
                    <div className="h-6 w-6 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center text-xs font-bold mr-2">
                      {issue.assigneeName.substring(0, 2).toUpperCase()}
                    </div>
                    <span className="text-sm text-gray-900">{issue.assigneeName}</span>
                  </div>
                ) : (
                  <span className="text-sm text-gray-500 italic">Unassigned</span>
                )}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {issue.dueDate ? (
                  <div className="flex items-center">
                    <Clock className="w-4 h-4 mr-1 text-gray-400" />
                    {new Date(issue.dueDate).toLocaleDateString()}
                  </div>
                ) : (
                  '-'
                )}
              </td>
            </tr>
          ))}
          {issues.length === 0 && (
            <tr>
              <td colSpan={7} className="px-6 py-10 text-center text-sm text-gray-500">
                No issues found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};
