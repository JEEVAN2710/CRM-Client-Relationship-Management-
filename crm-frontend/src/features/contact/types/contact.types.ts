export type ContactStatus = 'ACTIVE' | 'INACTIVE';
export type PreferredCommunication = 'EMAIL' | 'PHONE' | 'SMS' | 'WHATSAPP';

export interface Contact {
  id: number;
  contactCode: string;
  customerId: number;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  mobile?: string;
  designation?: string;
  department?: string;
  linkedinUrl?: string;
  birthday?: string;
  preferredCommunication: PreferredCommunication;
  isPrimary: boolean;
  status: ContactStatus;
  notes?: string;
  customerCode?: string;
  companyName?: string;
  createdBy?: string;
  createdAt?: string;
  updatedBy?: string;
  updatedAt?: string;
}

export interface ContactSummary {
  id: number;
  contactCode: string;
  companyName: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  designation?: string;
  department?: string;
  isPrimary: boolean;
  status: ContactStatus;
}

export interface CreateContactParams {
  customerId: number;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  mobile?: string;
  designation?: string;
  department?: string;
  linkedinUrl?: string;
  birthday?: string;
  preferredCommunication?: PreferredCommunication;
  isPrimary?: boolean;
  status?: ContactStatus;
  notes?: string;
}

export interface UpdateContactParams {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  mobile?: string;
  designation?: string;
  department?: string;
  linkedinUrl?: string;
  birthday?: string;
  preferredCommunication?: PreferredCommunication;
  isPrimary?: boolean;
  status?: ContactStatus;
  notes?: string;
}

export interface ContactFilterCriteria {
  searchTerm?: string;
  customerId?: number;
  status?: ContactStatus;
  department?: string;
  designation?: string;
  isPrimary?: boolean;
}

export interface PaginatedResponse<T> {
  content: T[];
  pageNumber: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  isFirst: boolean;
  isLast: boolean;
  hasNext: boolean;
  hasPrevious: boolean;
}
