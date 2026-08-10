import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, Mail, Phone, Building2, User, ChevronLeft, ChevronRight, Edit, Trash2 } from 'lucide-react';
import { useContacts, useContactMutations } from '../hooks/useContacts';
import { useAuth } from '../../auth/hooks/useAuth';
import { Badge } from '../../../components/ui/Badge';
import { Modal } from '../../../components/ui/Modal';

export const ContactsListPage: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const { data, loading, setPage, criteria, setCriteria, refresh } = useContacts();
  const { deleteContact } = useContactMutations();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [contactToDelete, setContactToDelete] = useState<number | null>(null);

  const canCreate = ['ADMIN', 'SALES_MANAGER', 'SALES'].includes(currentUser?.role || '');
  const canDelete = ['ADMIN', 'SALES_MANAGER'].includes(currentUser?.role || '');
  const canEdit = ['ADMIN', 'SALES_MANAGER', 'SALES'].includes(currentUser?.role || '');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setCriteria(prev => ({ ...prev, searchTerm }));
    setPage(0);
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      setCriteria(prev => ({ ...prev, searchTerm }));
      setPage(0);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchTerm, setCriteria, setPage]);

  const confirmDelete = async () => {
    if (contactToDelete) {
      await deleteContact(contactToDelete, () => {
        setIsDeleteModalOpen(false);
        refresh();
      });
    }
  };

  return (
    <div className="flex flex-col h-full space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-crm-text">Contacts</h1>
          <p className="text-sm text-crm-muted">Manage your business contacts</p>
        </div>
        {canCreate && (
          <button
            onClick={() => navigate('/contacts/create')}
            className="inline-flex items-center gap-2 bg-crm-primary hover:bg-crm-primary-hover text-white px-4 py-2 rounded-lg font-medium transition-colors"
          >
            <Plus className="w-4 h-4" />
            New Contact
          </button>
        )}
      </div>

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-4 bg-crm-card p-4 rounded-xl border border-crm-border">
        <form onSubmit={handleSearch} className="flex-1 relative">
          <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-crm-muted" />
          <input
            type="text"
            placeholder="Search by name, email, or company..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-crm-surface border border-crm-border rounded-lg pl-10 pr-4 py-2 text-sm text-crm-text placeholder:text-crm-muted focus:outline-none focus:border-crm-primary"
          />
        </form>
        <div className="flex gap-2">
          <select 
            className="bg-crm-surface border border-crm-border rounded-lg px-4 py-2 text-sm text-crm-text focus:outline-none focus:border-crm-primary"
            onChange={(e) => {
              setCriteria({ ...criteria, status: e.target.value as any || undefined });
              setPage(0);
            }}
          >
            <option value="">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
          </select>
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-hidden flex flex-col bg-crm-card rounded-xl border border-crm-border">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-crm-border bg-crm-surface/50">
                <th className="px-6 py-4 text-xs font-semibold text-crm-muted uppercase tracking-wider">Contact</th>
                <th className="px-6 py-4 text-xs font-semibold text-crm-muted uppercase tracking-wider">Customer</th>
                <th className="px-6 py-4 text-xs font-semibold text-crm-muted uppercase tracking-wider">Role</th>
                <th className="px-6 py-4 text-xs font-semibold text-crm-muted uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-xs font-semibold text-crm-muted uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-crm-border">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-crm-muted">Loading contacts...</td>
                </tr>
              ) : !data || data.content.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-crm-muted">
                    <User className="w-12 h-12 mx-auto mb-3 opacity-20" />
                    <p>No contacts found matching your criteria</p>
                  </td>
                </tr>
              ) : (
                data.content.map(contact => (
                  <tr key={contact.id} className="hover:bg-crm-surface/30 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-crm-primary/20 text-crm-primary flex items-center justify-center font-bold">
                          {`${contact.firstName?.[0] || ''}${contact.lastName?.[0] || ''}`.toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-crm-text group-hover:text-crm-primary transition-colors cursor-pointer" onClick={() => navigate(`/contacts/${contact.id}`)}>
                            {`${contact.firstName} ${contact.lastName}`}
                            {contact.isPrimary && <span className="ml-2 text-[10px] bg-crm-accent/20 text-crm-accent px-1.5 py-0.5 rounded uppercase font-bold">Primary</span>}
                          </p>
                          <div className="flex items-center gap-2 mt-1 text-xs text-crm-muted">
                            <span className="flex items-center gap-1"><Mail className="w-3 h-3"/> {contact.email}</span>
                            {contact.phone && <span className="flex items-center gap-1"><Phone className="w-3 h-3"/> {contact.phone}</span>}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-sm text-crm-text">
                        <Building2 className="w-4 h-4 text-crm-muted" />
                        {contact.companyName}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-crm-text">
                      <p>{contact.designation || '-'}</p>
                      <p className="text-xs text-crm-muted">{contact.department}</p>
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant={contact.status === 'ACTIVE' ? 'active' : 'inactive'}>
                        {contact.status}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        {canEdit && (
                          <button 
                            onClick={(e) => { e.stopPropagation(); navigate(`/contacts/${contact.id}/edit`); }}
                            className="p-1.5 text-crm-muted hover:text-crm-text hover:bg-crm-surface rounded"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                        )}
                        {canDelete && (
                          <button 
                            onClick={(e) => { 
                              e.stopPropagation(); 
                              setContactToDelete(contact.id); 
                              setIsDeleteModalOpen(true); 
                            }}
                            className="p-1.5 text-crm-muted hover:text-crm-danger hover:bg-crm-danger/10 rounded"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {data && data.totalPages > 1 && (
          <div className="mt-auto border-t border-crm-border p-4 flex items-center justify-between bg-crm-surface/30">
            <p className="text-xs text-crm-muted">
              Showing {(data.pageNumber * data.pageSize) + 1} to Math.min((data.pageNumber + 1) * data.pageSize, data.totalElements) of {data.totalElements} entries
            </p>
            <div className="flex gap-2">
              <button 
                onClick={() => setPage(p => Math.max(0, p - 1))}
                disabled={data.isFirst}
                className="p-1.5 rounded bg-crm-surface border border-crm-border text-crm-text disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button 
                onClick={() => setPage(p => p + 1)}
                disabled={data.isLast}
                className="p-1.5 rounded bg-crm-surface border border-crm-border text-crm-text disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      <Modal 
        isOpen={isDeleteModalOpen} 
        onClose={() => setIsDeleteModalOpen(false)}
        title="Delete Contact"
      >
        <div className="space-y-4">
          <p className="text-sm text-crm-muted">
            Are you sure you want to delete this contact? This action cannot be undone.
          </p>
          <div className="flex justify-end gap-3 pt-4 border-t border-crm-border">
            <button
              onClick={() => setIsDeleteModalOpen(false)}
              className="px-4 py-2 text-sm font-medium text-crm-text bg-crm-surface border border-crm-border rounded-lg hover:bg-crm-border transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={confirmDelete}
              className="px-4 py-2 text-sm font-medium text-white bg-crm-danger rounded-lg hover:bg-red-600 transition-colors"
            >
              Delete Contact
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

