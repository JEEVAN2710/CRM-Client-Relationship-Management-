export type MeetingType = 'CALL' | 'ONLINE_MEETING' | 'OFFICE_MEETING' | 'DEMO' | 'FOLLOW_UP' | 'PRESENTATION' | 'INTERNAL_MEETING';
export type MeetingStatus = 'SCHEDULED' | 'COMPLETED' | 'CANCELLED' | 'RESCHEDULED';

export interface Meeting {
  id: string;
  title: string;
  description?: string;
  customerId?: string;
  dealId?: string;
  organizerId: string;
  participantIds: string[];
  startTime: string;
  endTime: string;
  status: MeetingStatus;
  meetingType: MeetingType;
  createdAt?: string;
  updatedAt?: string;
}

export interface MeetingRequest {
  title: string;
  description?: string;
  customerId?: string;
  dealId?: string;
  participantIds: string[];
  startTime: string;
  endTime: string;
  status: MeetingStatus;
  meetingType: MeetingType;
}
