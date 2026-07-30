import { api } from '../../../services/api';
import { 
  Contact, 
  ContactSummary, 
  CreateContactParams, 
  UpdateContactParams, 
  ContactFilterCriteria,
  PaginatedResponse 
} from '../types/contact.types';

export const getContactsApi = async (
  page = 0,
  size = 10,
  sortBy = 'createdAt',
  sortDir = 'desc'
) => {
  const response = await api.get<{ data: PaginatedResponse<ContactSummary> }>('/api/contacts', {
    params: { page, size, sortBy, sortDir }
  });
  return response.data.data;
};

export const searchContactsApi = async (
  criteria: ContactFilterCriteria,
  page = 0,
  size = 10,
  sortBy = 'createdAt',
  sortDir = 'desc'
) => {
  const response = await api.get<{ data: PaginatedResponse<ContactSummary> }>('/api/contacts/search', {
    params: { ...criteria, page, size, sortBy, sortDir }
  });
  return response.data.data;
};

export const getContactsByCustomerApi = async (
  customerId: number,
  page = 0,
  size = 10,
  sortBy = 'createdAt',
  sortDir = 'desc'
) => {
  const response = await api.get<{ data: PaginatedResponse<ContactSummary> }>(`/api/contacts/customer/${customerId}`, {
    params: { page, size, sortBy, sortDir }
  });
  return response.data.data;
};

export const getContactByIdApi = async (id: string | number) => {
  const response = await api.get<{ data: Contact }>(`/api/contacts/${id}`);
  return response.data.data;
};

export const createContactApi = async (data: CreateContactParams) => {
  const response = await api.post<{ data: Contact }>('/api/contacts', data);
  return response.data.data;
};

export const updateContactApi = async (id: string | number, data: UpdateContactParams) => {
  const response = await api.put<{ data: Contact }>(`/api/contacts/${id}`, data);
  return response.data.data;
};

export const deleteContactApi = async (id: string | number) => {
  const response = await api.delete(`/api/contacts/${id}`);
  return response.data;
};

export const setPrimaryContactApi = async (id: string | number) => {
  const response = await api.patch<{ data: Contact }>(`/api/contacts/${id}/primary`);
  return response.data.data;
};
