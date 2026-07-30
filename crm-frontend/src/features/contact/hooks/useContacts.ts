import { useState, useCallback, useEffect } from 'react';
import toast from 'react-hot-toast';
import { 
  getContactsApi, 
  getContactByIdApi, 
  createContactApi, 
  updateContactApi, 
  deleteContactApi,
  setPrimaryContactApi,
  searchContactsApi,
  getContactsByCustomerApi
} from '../api/contactApi';
import { 
  Contact, 
  ContactSummary, 
  CreateContactParams, 
  UpdateContactParams, 
  ContactFilterCriteria,
  PaginatedResponse 
} from '../types/contact.types';
import { useNavigate } from 'react-router-dom';

export const useContacts = (initialCriteria: ContactFilterCriteria = {}, initialPage = 0, initialSize = 10) => {
  const [data, setData] = useState<PaginatedResponse<ContactSummary> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [page, setPage] = useState(initialPage);
  const [size, setSize] = useState(initialSize);
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [criteria, setCriteria] = useState<ContactFilterCriteria>(initialCriteria);

  const fetchContacts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      let res;
      if (criteria.customerId && !criteria.searchTerm && Object.keys(criteria).length === 1) {
        res = await getContactsByCustomerApi(criteria.customerId, page, size, sortBy, sortDir);
      } else if (Object.keys(criteria).length > 0) {
        res = await searchContactsApi(criteria, page, size, sortBy, sortDir);
      } else {
        res = await getContactsApi(page, size, sortBy, sortDir);
      }
      setData(res);
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Failed to fetch contacts';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, [page, size, sortBy, sortDir, criteria]);

  useEffect(() => {
    fetchContacts();
  }, [fetchContacts]);

  return {
    data,
    loading,
    error,
    page,
    setPage,
    size,
    setSize,
    sortBy,
    setSortBy,
    sortDir,
    setSortDir,
    criteria,
    setCriteria,
    refresh: fetchContacts
  };
};

export const useContact = (id: string | number | undefined) => {
  const [contact, setContact] = useState<Contact | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchContact = useCallback(async () => {
    if (!id) return;
    try {
      setLoading(true);
      setError(null);
      const res = await getContactByIdApi(id);
      setContact(res);
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Failed to fetch contact details';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchContact();
  }, [fetchContact]);

  return { contact, loading, error, refresh: fetchContact };
};

export const useContactMutations = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const createContact = async (data: CreateContactParams) => {
    try {
      setLoading(true);
      const res = await createContactApi(data);
      toast.success('Contact created successfully');
      navigate('/contacts');
      return res;
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to create contact');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updateContact = async (id: string | number, data: UpdateContactParams) => {
    try {
      setLoading(true);
      const res = await updateContactApi(id, data);
      toast.success('Contact updated successfully');
      navigate('/contacts');
      return res;
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to update contact');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const deleteContact = async (id: string | number, onSuccess?: () => void) => {
    try {
      setLoading(true);
      await deleteContactApi(id);
      toast.success('Contact deleted successfully');
      if (onSuccess) onSuccess();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to delete contact');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const setPrimaryContact = async (id: string | number, onSuccess?: () => void) => {
    try {
      setLoading(true);
      await setPrimaryContactApi(id);
      toast.success('Primary contact updated successfully');
      if (onSuccess) onSuccess();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to set primary contact');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { createContact, updateContact, deleteContact, setPrimaryContact, loading };
};
