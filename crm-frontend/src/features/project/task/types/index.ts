export type ProjectTaskStatus = 'TODO' | 'IN_PROGRESS' | 'IN_REVIEW' | 'BLOCKED' | 'COMPLETED';
export type ProjectTaskPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';

export interface ProjectTask {
  id: string;
  projectId: string;
  title: string;
  description?: string;
  status: ProjectTaskStatus;
  priority: ProjectTaskPriority;
  assigneeId?: string;
  reporterId: string;
  storyPoints?: number;
  startDate?: string;
  dueDate?: string;
  completedAt?: string;
  parentTaskId?: string;
  subtasks?: ProjectTask[];
  createdAt: string;
  updatedAt: string;
}

export type DependencyType = 'BLOCKS' | 'IS_BLOCKED_BY' | 'RELATES_TO' | 'DUPLICATES';

export interface ProjectTaskDependency {
  id: string;
  taskId: string;
  dependsOnTaskId: string;
  type: DependencyType;
  createdAt: string;
}

export interface ProjectTaskComment {
  id: string;
  taskId: string;
  userId: string;
  content: string; // rich text/markdown
  createdAt: string;
  updatedAt: string;
}

export interface ProjectTaskChecklist {
  id: string;
  taskId: string;
  title: string;
  isCompleted: boolean;
  order: number;
}

export interface ProjectTaskTimeLog {
  id: string;
  taskId: string;
  userId: string;
  durationMinutes: number;
  description?: string;
  date: string;
}
