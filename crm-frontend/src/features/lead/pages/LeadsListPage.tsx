import React, { useEffect, useState } from 'react';
import { Plus, Search, Filter, Briefcase, Mail, Phone, ExternalLink, Pencil, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { leadApi } from '../api/leadApi';
import { LeadSummary } from '../types';
import { toast } from 'react-hot-toast';
import { useAuth } from '../../auth/context/AuthContext';

export const LeadsListPage: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  
  const [leads, setLeads] = useState<LeadSummary[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Pagination & Filtering
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  
  const fetchLeads = async () => {
    try {
      setLoading(true);
      const res = await leadApi.searchLeads({
        query: searchQuery,
        status: statusFilter,
        page,
        size: 10
      });
      setLeads(res.data?.content || []);
      setTotalPages(res.data?.totalPages || 1);
    } catch (error) {
      toast.error('Failed to load leads');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchLeads();
    }, 300);
    return () => clearTimeout(timer);
  }, [page, statusFilter, searchQuery]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(0);
    fetchLeads();
  };
  
  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this lead?')) {
      try {
        await leadApi.deleteLead(id);
        toast.success('Lead deleted successfully');
        fetchLeads();
      } catch (error) {
        toast.error('Failed to delete lead');
      }
    }
  };
  
  const canCreate = true;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-crm-text mb-1">Leads</h1>
          <p className="text-crm-muted text-sm">Manage potential customers and conversions.</p>
        </div>
        {canCreate && (
          <button
            onClick={() => navigate('/leads/new')}
            className="flex items-center gap-2 px-4 py-2 bg-crm-primary text-white rounded-lg hover:bg-crm-primary-hover transition-colors shadow-lg shadow-crm-primary/20 text-sm font-medium"
          >
            <Plus className="w-4 h-4" />
            Add Lead
          </button>
        )}
      </div>

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between bg-crm-card p-4 rounded-xl border border-crm-border shadow-sm">
        <form onSubmit={handleSearch} className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-crm-muted" />
          <input
            type="text"
            placeholder="Search leads..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-crm-surface border border-crm-border text-crm-text text-sm rounded-lg pl-10 pr-4 py-2 focus:outline-none focus:border-crm-primary transition-colors placeholder:text-crm-muted/50"
          />
        </form>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-crm-muted" />
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(0);
              }}
              className="bg-crm-surface border border-crm-border text-crm-text text-sm rounded-lg pl-10 pr-8 py-2 focus:outline-none focus:border-crm-primary transition-colors appearance-none"
            >
              <option value="">All Statuses</option>
              <option value="NEW">New</option>
              <option value="CONTACTED">Contacted</option>
              <option value="QUALIFIED">Qualified</option>
              <option value="PROPOSAL_SENT">Proposal Sent</option>
              <option value="NEGOTIATION">Negotiation</option>
              <option value="LOST">Lost</option>
              <option value="CONVERTED">Converted</option>
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-crm-card rounded-xl border border-crm-border overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-crm-muted">
            <thead className="text-xs uppercase bg-crm-surface/50 border-b border-crm-border text-crm-muted font-semibold">
              <tr>
                <th className="px-6 py-4">Lead</th>
                <th className="px-6 py-4">Contact Info</th>
                <th className="px-6 py-4">Status & Rating</th>
                <th className="px-6 py-4">Assigned To</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-crm-muted">Loading leads...</td>
                </tr>
              ) : leads.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-crm-muted">No leads found.</td>
                </tr>
              ) : (
                leads.map((lead) => (
                  <tr key={lead.id} className="border-b border-crm-border hover:bg-crm-surface/30 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-medium text-crm-text">{lead.companyName}</div>
                      <div className="text-xs text-crm-muted mt-0.5">{lead.leadCode}</div>
                      {lead.converted && (
                        <span className="inline-block mt-1 px-2 py-0.5 text-[10px] uppercase font-bold rounded bg-crm-success/20 text-crm-success">
                          Converted
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Briefcase className="w-3.5 h-3.5" />
                        <span className="text-crm-text">{lead.firstName} {lead.lastName}</span>
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        <Mail className="w-3.5 h-3.5" />
                        <span className="truncate max-w-[150px]">{lead.email}</span>
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        <Phone className="w-3.5 h-3.5" />
                        <span>{lead.phone}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border border-crm-border bg-crm-surface text-crm-text">
                        {lead.status}
                      </div>
                      {lead.rating && (
                        <div className={`mt-2 inline-flex items-center px-2 py-0.5 rounded text-xs font-bold ${
                          lead.rating === 'HOT' ? 'bg-crm-danger/20 text-crm-danger' :
                          lead.rating === 'WARM' ? 'bg-crm-warning/20 text-crm-warning' :
                          'bg-crm-primary/20 text-crm-primary'
                        }`}>
                          {lead.rating}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      {lead.assignedToName || <span className="text-crm-muted italic">Unassigned</span>}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => navigate(`/leads/${lead.id}`)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-crm-surface hover:bg-crm-primary/20 border border-crm-border hover:border-crm-primary/50 text-white rounded text-xs transition-colors"
                        >
                          View <ExternalLink className="w-3 h-3" />
                        </button>
                        
                        {!lead.converted && (currentUser?.role === 'ADMIN' || currentUser?.role === 'SALES_MANAGER' || currentUser?.role === 'SUPPORT' || (currentUser?.role === 'SALES' && lead.assignedToId === currentUser?.id)) && (
                          <button
                            onClick={() => navigate(`/leads/${lead.id}/edit`)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-crm-surface hover:bg-crm-primary/20 border border-crm-border hover:border-crm-primary/50 text-white rounded text-xs transition-colors"
                            title="Edit Lead"
                          >
                            <Pencil className="w-3 h-3" />
                          </button>
                        )}
                        
                        {!lead.converted && (currentUser?.role === 'ADMIN' || currentUser?.role === 'SALES_MANAGER') && (
                          <button
                            onClick={() => handleDelete(lead.id)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-crm-surface hover:bg-crm-danger/20 border border-crm-border hover:border-crm-danger/50 text-crm-danger rounded text-xs transition-colors"
                            title="Delete Lead"
                          >
                            <Trash2 className="w-3 h-3" />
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
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-6 py-4 border-t border-crm-border bg-crm-surface/30">
            <button
              onClick={() => setPage(p => Math.max(0, p - 1))}
              disabled={page === 0}
              className="px-3 py-1 text-sm bg-crm-surface border border-crm-border rounded hover:text-crm-text disabled:opacity-50"
            >
              Previous
            </button>
            <span className="text-sm">Page {page + 1} of {totalPages}</span>
            <button
              onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
              disabled={page >= totalPages - 1}
              className="px-3 py-1 text-sm bg-crm-surface border border-crm-border rounded hover:text-crm-text disabled:opacity-50"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

