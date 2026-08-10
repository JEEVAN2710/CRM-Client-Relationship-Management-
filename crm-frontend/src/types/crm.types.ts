export type TaskStatus = 'todo' | 'in-progress' | 'review' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';
export type LeadStatus = 'new' | 'contacted' | 'qualified' | 'lost';
export type DealStage = 'PROSPECTING' | 'PROPOSAL' | 'NEGOTIATION' | 'CLOSED_WON' | 'CLOSED_LOST';
export type DealStatus = 'ACTIVE' | 'CLOSED';
export type ActivityType = 'call' | 'meeting' | 'email' | 'task';

export interface CRMTask {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  assignee: string;
  dueDate: string;
  tags: string[];
  progress: number;
  createdAt: string;
}

export interface CRMLead {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  status: LeadStatus;
  source: string;
  value: number;
  assignee: string;
  createdAt: string;
}

export interface CRMContact {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  role: string;
  avatar: string;
  lastContact: string;
  tags: string[];
}

export interface CRMDeal {
  id: number;
  dealCode: string;
  title: string;
  description: string;
  customerId: number;
  customerName: string;
  contactId?: number;
  contactName?: string;
  value: number;
  probability: number;
  expectedRevenue: number;
  stage: DealStage;
  closeDate: string;
  actualCloseDate?: string;
  assignedToId?: number;
  assignedToName?: string;
  status: DealStatus;
  lossReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateDealRequest {
  title: string;
  description?: string;
  customerId: number;
  contactId?: number;
  value: number;
  probability: number;
  closeDate?: string;
  stage?: DealStage;
  lossReason?: string;
  assignedToId?: number;
}

export interface UpdateDealRequest extends CreateDealRequest {}

export interface CRMMeeting {
  id: string;
  title: string;
  participants: string[];
  date: string;
  time: string;
  duration: number;
  location: string;
  status: 'upcoming' | 'completed' | 'cancelled';
}

export interface CRMCall {
  id: string;
  contact: string;
  company: string;
  duration: number;
  direction: 'inbound' | 'outbound';
  outcome: 'answered' | 'voicemail' | 'no-answer';
  date: string;
  notes: string;
}

export interface CRMCampaign {
  id: string;
  name: string;
  type: 'email' | 'social' | 'paid' | 'content';
  status: 'active' | 'paused' | 'completed';
  budget: number;
  spent: number;
  leads: number;
  conversions: number;
  startDate: string;
  endDate: string;
}

export interface NavItem {
  id: string;
  label: string;
  icon: string;
  path: string;
  badge?: number;
  group: string;
}

export interface StatCard {
  label: string;
  value: string | number;
  change: number;
  changeLabel: string;
  icon: string;
  color: string;
}
