export interface SalesOverview {
  totalRevenue: number;
  pipelineValue: number;
  winRate: number;
  expectedRevenue: number;
  openDeals: number;
  wonDeals: number;
  lostDeals: number;
  lostRevenue: number;
  avgDealSize: number;
}

export interface LeadAnalytics {
  totalLeads: number;
  newLeads: number;
  qualifiedLeads: number;
  convertedLeads: number;
  conversionRate: number;
}

export interface CustomerAnalytics {
  totalCustomers: number;
  activeCustomers: number;
  churnRate: number;
  customerLifetimeValue: number;
}

export interface TaskAnalytics {
  totalTasks: number;
  completedTasks: number;
  overdueTasks: number;
  completionRate: number;
}

export interface UserPerformance {
  userId: string;
  userName: string;
  dealsWon: number;
  revenueGenerated: number;
  tasksCompleted: number;
  meetingsHeld: number;
}

export interface ActivityAnalytics {
  emailsSent: number;
  callsMade: number;
  meetingsScheduled: number;
  documentsSent: number;
}

export interface ChartData {
  name: string;
  value: number;
  [key: string]: any;
}

export interface DashboardData {
  salesOverview: SalesOverview;
  leadAnalytics: LeadAnalytics;
  customerAnalytics: CustomerAnalytics;
  taskAnalytics: TaskAnalytics;
  userPerformance: UserPerformance[];
  activityAnalytics: ActivityAnalytics;
  revenueTrend: ChartData[];
  dealsByStage: ChartData[];
  leadStatus: ChartData[];
}
