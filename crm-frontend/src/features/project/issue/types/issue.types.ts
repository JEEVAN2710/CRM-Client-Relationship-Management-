export enum IssueType {
  BUG = 'BUG',
  TASK = 'TASK',
  SUBTASK = 'SUBTASK',
  STORY = 'STORY',
  EPIC = 'EPIC',
}

export enum IssueSeverity {
  CRITICAL = 'CRITICAL',
  HIGH = 'HIGH',
  MEDIUM = 'MEDIUM',
  LOW = 'LOW',
}

export enum IssuePriority {
  URGENT = 'URGENT',
  HIGH = 'HIGH',
  NORMAL = 'NORMAL',
  LOW = 'LOW',
}

export enum IssueStatus {
  OPEN = 'OPEN',
  ASSIGNED = 'ASSIGNED',
  IN_PROGRESS = 'IN_PROGRESS',
  TESTING = 'TESTING',
  RESOLVED = 'RESOLVED',
  CLOSED = 'CLOSED',
}

export interface ProjectIssueComment {
  id: string;
  issueId: string;
  authorId: string;
  authorName: string;
  content: string;
  createdAt: string;
  updatedAt?: string;
}

export interface ProjectIssueAttachment {
  id: string;
  issueId: string;
  fileName: string;
  fileUrl: string;
  fileType: string;
  fileSize: number;
  uploadedAt: string;
}

export interface ProjectIssue {
  id: string;
  projectId: string;
  issueCode: string;
  title: string;
  description: string;
  type: IssueType;
  severity: IssueSeverity;
  priority: IssuePriority;
  status: IssueStatus;
  assigneeId?: string;
  assigneeName?: string;
  reporterId: string;
  reporterName: string;
  environment?: string;
  browser?: string;
  os?: string;
  stepsToReproduce?: string;
  expectedResult?: string;
  actualResult?: string;
  sprintId?: string;
  taskId?: string;
  milestoneId?: string;
  dueDate?: string;
  createdAt: string;
  updatedAt: string;
  comments: ProjectIssueComment[];
  attachments: ProjectIssueAttachment[];
}

export interface ProjectIssueRequest {
  title: string;
  description: string;
  type: IssueType;
  severity: IssueSeverity;
  priority: IssuePriority;
  status?: IssueStatus;
  assigneeId?: string;
  environment?: string;
  browser?: string;
  os?: string;
  stepsToReproduce?: string;
  expectedResult?: string;
  actualResult?: string;
  sprintId?: string;
  taskId?: string;
  milestoneId?: string;
  dueDate?: string;
}

export interface IssueSearchParams {
  projectId: string;
  status?: IssueStatus;
  type?: IssueType;
  assigneeId?: string;
  search?: string;
}
