export type LeadStatus = 'NEW' | 'CONTACTED' | 'QUALIFIED' | 'PROPOSAL_SENT' | 'NEGOTIATION' | 'LOST' | 'CONVERTED';
export type LeadRating = 'HOT' | 'WARM' | 'COLD';
export type LeadSource = 'WEBSITE' | 'EMAIL' | 'PHONE' | 'REFERRAL' | 'SOCIAL_MEDIA' | 'EVENT' | 'ADVERTISEMENT' | 'MANUAL';

export interface Lead {
  id: number;
  leadCode: string;
  companyName: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  website?: string;
  industry?: string;
  leadSource: LeadSource;
  estimatedValue?: number;
  assignedToId?: number;
  assignedToName?: string;
  status: LeadStatus;
  rating?: LeadRating;
  city?: string;
  state?: string;
  country?: string;
  description?: string;
  converted: boolean;
  convertedDate?: string;
  convertedCustomerId?: number;
  createdAt: string;
  updatedAt: string;
}

export interface LeadSummary {
  id: number;
  leadCode: string;
  companyName: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  status: LeadStatus;
  rating?: LeadRating;
  leadSource: LeadSource;
  estimatedValue?: number;
  assignedToId?: number;
  assignedToName?: string;
  converted: boolean;
  createdAt: string;
}

export interface CreateLeadData {
  companyName: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  website?: string;
  industry?: string;
  leadSource: LeadSource;
  estimatedValue?: number;
  assignedToId?: number;
  rating?: LeadRating;
  city?: string;
  state?: string;
  country?: string;
  description?: string;
}

export interface UpdateLeadData extends CreateLeadData {}

export interface ConvertLeadData {
  createInitialTask: boolean;
  taskTitle?: string;
  taskDueDate?: string;
  taskAssignedToId?: number;
  taskDescription?: string;
  createDeal?: boolean;
  dealTitle?: string;
  dealValue?: number;
  dealExpectedCloseDate?: string;
}
