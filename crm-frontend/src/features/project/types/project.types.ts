export enum ProjectStatus {
  PLANNING = 'PLANNING',
  ACTIVE = 'ACTIVE',
  ON_HOLD = 'ON_HOLD',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

export enum ProjectPriority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL',
}

export enum ProjectHealth {
  ON_TRACK = 'ON_TRACK',
  AT_RISK = 'AT_RISK',
  OFF_TRACK = 'OFF_TRACK',
}

export enum ProjectType {
  INTERNAL = 'INTERNAL',
  CLIENT = 'CLIENT',
  MAINTENANCE = 'MAINTENANCE',
  RESEARCH = 'RESEARCH',
}

export interface Project {
  id: string;
  projectCode: string;
  projectName: string;
  description: string;
  status: ProjectStatus;
  priority: ProjectPriority;
  type: ProjectType;
  health: ProjectHealth;
  startDate: string;
  plannedEndDate: string;
  actualEndDate?: string;
  completionPercentage: number;
  clientName?: string;
  projectManagerId?: string;
  projectManagerName?: string;
  estimatedBudget?: number;
  actualBudget?: number;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectSearchCriteria {
  searchTerm?: string;
  status?: ProjectStatus;
  priority?: ProjectPriority;
  health?: ProjectHealth;
  type?: ProjectType;
  projectManagerId?: string;
  clientId?: string;
  page?: number;
  limit?: number;
}
