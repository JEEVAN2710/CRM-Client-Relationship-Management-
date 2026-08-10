import React, { useState, useEffect } from 'react';
import { DragDropContext, DropResult } from '@hello-pangea/dnd';
import { ProjectTask, ProjectTaskStatus } from '../../types';
import { KanbanColumn } from './KanbanColumn';
import { KanbanToolbar } from './KanbanToolbar';
import { TaskSideDrawer } from './TaskSideDrawer';
import { projectTaskService } from '../../services/projectTaskService';
import toast from 'react-hot-toast';

interface ProjectKanbanBoardProps {
  projectId: string;
}

const COLUMNS: { id: ProjectTaskStatus; title: string }[] = [
  { id: 'TODO', title: 'To Do' },
  { id: 'IN_PROGRESS', title: 'In Progress' },
  { id: 'IN_REVIEW', title: 'In Review' },
  { id: 'BLOCKED', title: 'Blocked' },
  { id: 'COMPLETED', title: 'Completed' },
];

export const ProjectKanbanBoard: React.FC<ProjectKanbanBoardProps> = ({ projectId }) => {
  const [tasks, setTasks] = useState<ProjectTask[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'board' | 'list' | 'swimlane'>('board');
  const [selectedTask, setSelectedTask] = useState<ProjectTask | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchTasks();
  }, [projectId]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger shortcuts if typing in input/textarea
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement).tagName)) return;
      
      switch (e.key) {
        case 'n':
        case 'N':
          // Handle new task shortcut
          break;
        case 'f':
        case 'F':
          // Handle filter shortcut
          break;
        case '/':
          e.preventDefault();
          // Focus search
          break;
        case 'Escape':
          setIsDrawerOpen(false);
          break;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const fetchTasks = async () => {
    try {
      setIsLoading(true);
      const data = await projectTaskService.getTasks(projectId);
      setTasks(data);
    } catch (error) {
      toast.error('Failed to load tasks');
    } finally {
      setIsLoading(false);
    }
  };

  const onDragEnd = async (result: DropResult) => {
    const { destination, source, draggableId } = result;

    if (!destination) return;

    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    ) {
      return;
    }

    const newStatus = destination.droppableId as ProjectTaskStatus;
    
    // Optimistic update
    const taskIndex = tasks.findIndex(t => t.id === draggableId);
    if (taskIndex === -1) return;
    
    const newTasks = [...tasks];
    const updatedTask = { ...newTasks[taskIndex], status: newStatus };
    newTasks[taskIndex] = updatedTask;
    
    setTasks(newTasks);

    try {
      await projectTaskService.updateTask(draggableId, { status: newStatus });
      toast.success('Task updated');
    } catch (error) {
      // Revert on failure
      setTasks(tasks);
      toast.error('Failed to update task status');
    }
  };

  const handleTaskClick = (task: ProjectTask) => {
    setSelectedTask(task);
    setIsDrawerOpen(true);
  };

  const filteredTasks = tasks.filter(task => {
    if (!searchQuery) return true;
    const lowerQuery = searchQuery.toLowerCase();
    return (
      task.title.toLowerCase().includes(lowerQuery) ||
      task.id.toLowerCase().includes(lowerQuery) ||
      (task.assigneeId && task.assigneeId.toLowerCase().includes(lowerQuery))
    );
  });

  return (
    <div className="flex flex-col h-full bg-gray-950 font-sans overflow-hidden">
      <KanbanToolbar 
        onSearch={setSearchQuery} 
        viewMode={viewMode} 
        onViewChange={setViewMode}
        onNewTask={() => {}}
      />
      
      <div className="flex-1 overflow-x-auto overflow-y-hidden p-6 relative">
        {isLoading ? (
          <div className="flex items-center justify-center h-full text-gray-500">Loading tasks...</div>
        ) : viewMode === 'board' ? (
          <DragDropContext onDragEnd={onDragEnd}>
            <div className="flex space-x-6 h-full items-start">
              {COLUMNS.map(column => (
                <KanbanColumn
                  key={column.id}
                  id={column.id}
                  title={column.title}
                  tasks={filteredTasks.filter(t => t.status === column.id)}
                  onTaskClick={handleTaskClick}
                />
              ))}
            </div>
          </DragDropContext>
        ) : (
          <div className="text-gray-400 p-8 text-center bg-gray-900 rounded-xl border border-gray-800">
            {viewMode === 'list' ? 'List View' : 'Swimlane View'} is under construction.
          </div>
        )}
      </div>

      <TaskSideDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        task={selectedTask}
      />
    </div>
  );
};
