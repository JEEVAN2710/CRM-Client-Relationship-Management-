import React, { useState, useEffect } from 'react';
import { IssueBoard } from './IssueBoard';
import { IssueList } from './IssueList';
import { IssueFormModal } from './IssueFormModal';
import { IssueDetailsDrawer } from './IssueDetailsDrawer';
import { ProjectIssue, IssueStatus, ProjectIssueRequest } from '../types/issue.types';
import { issueService } from '../services/issueService';
import { LayoutGrid, List, Plus } from 'lucide-react';

interface IssueTrackerProps {
  projectId: string;
}

export const IssueTracker: React.FC<IssueTrackerProps> = ({ projectId }) => {
  const [view, setView] = useState<'board' | 'list'>('board');
  const [issues, setIssues] = useState<ProjectIssue[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedIssue, setSelectedIssue] = useState<ProjectIssue | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  useEffect(() => {
    fetchIssues();
  }, [projectId]);

  const fetchIssues = async () => {
    try {
      setLoading(true);
      // In a real app, this would be an actual API call
      // const data = await issueService.getIssues(projectId);
      // setIssues(data);
      
      // Mock Data for demonstration
      setIssues([
        {
          id: '1',
          projectId,
          issueCode: 'CRM-101',
          title: 'Login page throwing 500 error on invalid credentials',
          description: 'When submitting invalid credentials, the API returns a 500 instead of 401.',
          type: 'BUG' as any,
          severity: 'HIGH' as any,
          priority: 'URGENT' as any,
          status: IssueStatus.OPEN,
          reporterId: 'r1',
          reporterName: 'Alice Smith',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          comments: [],
          attachments: []
        },
        {
          id: '2',
          projectId,
          issueCode: 'CRM-102',
          title: 'Implement OAuth2 login with Google',
          description: 'Add sign in with Google functionality to the login page.',
          type: 'STORY' as any,
          severity: 'MEDIUM' as any,
          priority: 'NORMAL' as any,
          status: IssueStatus.IN_PROGRESS,
          assigneeId: 'u1',
          assigneeName: 'John Doe',
          reporterId: 'r1',
          reporterName: 'Alice Smith',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          comments: [
            { id: 'c1', issueId: '2', authorId: 'u1', authorName: 'John Doe', content: 'Started working on the UI.', createdAt: new Date().toISOString() }
          ],
          attachments: []
        }
      ]);
    } catch (error) {
      console.error('Failed to fetch issues', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateIssue = async (data: ProjectIssueRequest) => {
    try {
      // const newIssue = await issueService.createIssue(projectId, data);
      const newIssue: ProjectIssue = {
        id: Math.random().toString(),
        projectId,
        issueCode: \`CRM-\${Math.floor(Math.random() * 1000)}\`,
        ...data,
        status: data.status || IssueStatus.OPEN,
        reporterId: 'current-user',
        reporterName: 'Current User',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        comments: [],
        attachments: []
      } as ProjectIssue;
      
      setIssues(prev => [...prev, newIssue]);
      setIsFormOpen(false);
    } catch (error) {
      console.error('Failed to create issue', error);
    }
  };

  const handleStatusChange = async (issueId: string, newStatus: IssueStatus) => {
    try {
      // await issueService.updateIssueStatus(projectId, issueId, newStatus);
      setIssues(prev => prev.map(issue => 
        issue.id === issueId ? { ...issue, status: newStatus } : issue
      ));
      
      if (selectedIssue && selectedIssue.id === issueId) {
        setSelectedIssue({ ...selectedIssue, status: newStatus });
      }
    } catch (error) {
      console.error('Failed to update status', error);
    }
  };

  const handleAddComment = async (issueId: string, content: string) => {
    try {
      // const newComment = await issueService.addComment(projectId, issueId, content);
      const newComment = {
        id: Math.random().toString(),
        issueId,
        authorId: 'current-user',
        authorName: 'Current User',
        content,
        createdAt: new Date().toISOString()
      };
      
      setIssues(prev => prev.map(issue => {
        if (issue.id === issueId) {
          return { ...issue, comments: [...(issue.comments || []), newComment] };
        }
        return issue;
      }));

      if (selectedIssue && selectedIssue.id === issueId) {
        setSelectedIssue({
          ...selectedIssue,
          comments: [...(selectedIssue.comments || []), newComment]
        });
      }
    } catch (error) {
      console.error('Failed to add comment', error);
    }
  };

  const openIssueDetails = (issue: ProjectIssue) => {
    setSelectedIssue(issue);
    setIsDrawerOpen(true);
  };

  if (loading) {
    return <div className="p-8 text-center text-gray-500">Loading issues...</div>;
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center mb-4">
        <div className="flex bg-white rounded-lg border border-gray-200 p-1">
          <button
            onClick={() => setView('board')}
            className={\`p-1.5 rounded \${view === 'board' ? 'bg-gray-100 text-indigo-600' : 'text-gray-500 hover:text-gray-700'}\`}
            title="Board View"
          >
            <LayoutGrid className="w-5 h-5" />
          </button>
          <button
            onClick={() => setView('list')}
            className={\`p-1.5 rounded \${view === 'list' ? 'bg-gray-100 text-indigo-600' : 'text-gray-500 hover:text-gray-700'}\`}
            title="List View"
          >
            <List className="w-5 h-5" />
          </button>
        </div>

        <button
          onClick={() => setIsFormOpen(true)}
          className="flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors text-sm font-medium"
        >
          <Plus className="w-4 h-4 mr-2" />
          Create Issue
        </button>
      </div>

      {view === 'board' ? (
        <IssueBoard 
          issues={issues} 
          onIssueClick={openIssueDetails} 
          onStatusChange={handleStatusChange} 
        />
      ) : (
        <IssueList 
          issues={issues} 
          onIssueClick={openIssueDetails} 
        />
      )}

      <IssueFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSubmit={handleCreateIssue}
      />

      <IssueDetailsDrawer
        issue={selectedIssue}
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        onStatusChange={handleStatusChange}
        onAddComment={handleAddComment}
      />
    </div>
  );
};
