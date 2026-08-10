export type EntityType = 'CUSTOMER' | 'CONTACT' | 'LEAD' | 'DEAL' | 'TASK' | 'USER' | 'EMPLOYEE';
export type ActivityType = 'CREATE' | 'UPDATE' | 'DELETE' | 'ASSIGN' | 'STATUS_CHANGE' | 'STAGE_CHANGE' | 'CONVERT' | 'COMPLETE' | 'REOPEN' | 'LOGIN' | 'LOGOUT';
export type Severity = 'INFO' | 'SUCCESS' | 'WARNING' | 'ERROR';

export interface Activity {
  id: number;
  activityCode: string;
  entityType: EntityType;
  entityId: number;
  entityName: string;
  activityType: ActivityType;
  title: string;
  description: string;
  performedByUserId: number;
  performedByUserName: string;
  severity: Severity;
  icon: string;
  metadata: Record<string, any>;
  createdAt: string;
}

export interface ActivitySearchCriteria {
  query?: string;
  entityType?: EntityType;
  activityType?: ActivityType;
  severity?: Severity;
}
