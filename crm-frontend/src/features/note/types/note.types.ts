export interface Note {
  id: string;
  entityType: string;
  entityId: string;
  title: string;
  content: string;
  isPinned: boolean;
  createdBy: string;
  updatedBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface NoteRequest {
  title: string;
  content: string;
  isPinned?: boolean;
}
