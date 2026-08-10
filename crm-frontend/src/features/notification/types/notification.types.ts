export type NotificationType = 'TASK_ASSIGNED' | 'TASK_COMPLETED' | 'TASK_OVERDUE' | 'LEAD_ASSIGNED' | 'LEAD_CONVERTED' | 'DEAL_CREATED' | 'DEAL_STAGE_CHANGED' | 'DEAL_WON' | 'DEAL_LOST' | 'CUSTOMER_CREATED' | 'CONTACT_CREATED' | 'MEETING_CREATED' | 'REMINDER' | 'NOTE_MENTION' | 'FILE_UPLOADED' | 'SYSTEM';

export type NotificationPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: NotificationType;
  referenceType?: string;
  referenceId?: string;
  userId: string;
  priority: NotificationPriority;
  isRead: boolean;
  createdAt: string;
}

export interface NotificationState {
  notifications: Notification[];
  unreadCount: number;
  loading: boolean;
  error: string | null;
}
