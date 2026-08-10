export interface StickyNote {
  id: string;
  userId: string;
  title: string;
  content: string;
  color: string;
  positionX: number;
  positionY: number;
  width: number;
  height: number;
  isPinned: boolean;
  isArchived: boolean;
  reminderAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PersonalTask {
  id: string;
  userId: string;
  title: string;
  description?: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  status: 'TODO' | 'IN_PROGRESS' | 'COMPLETED';
  dueDate?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PinnedItem {
  id: string;
  userId: string;
  entityType: string;
  entityId: string;
  createdAt: string;
}
