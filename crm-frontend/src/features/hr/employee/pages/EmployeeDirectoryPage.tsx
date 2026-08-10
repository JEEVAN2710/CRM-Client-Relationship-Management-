import React, { useEffect, useState, useCallback } from 'react';
import { Plus, Search, Filter, ExternalLink, Edit, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { employeeService } from '../services/employeeService';
import { EmployeeSummary, EmploymentStatus, EmploymentType } from '../types/employee.types';
import { EmployeeStatusBadge } from '../components/EmployeeStatusBadge';
import { useAuth } from '../../../auth/context/AuthContext';
import toast from 'react-hot-toast';

export const EmployeeDirectoryPage: React.FC = () => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [employees, setEmployees] = useState<EmployeeSummary[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Pagination & Filtering
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<EmploymentStatus | ''>('');
  const [typeFilter, setTypeFilter] = useState<EmploymentType | ''>('');

  const fetchEmployees = useCallback(async () => {
    try {
      setLoading(true);
      const res = await employeeService.searchEmployees({
        keyword: searchQuery || undefined,
        employmentStatus: statusFilter || undefined,
        employmentType: typeFilter || undefined,
        page,
        size: 50,
        sortBy: 'createdAt',
        sortDirection: 'DESC'
      });
      const responseData = (res.data as any).data || res.data;
      setEmployees(responseData?.content || []);
      setTotalPages(responseData?.totalPages || 1);
      setTotalElements(responseData?.totalElements || 0);
    } catch (error) {
      toast.error('Failed to load employees');
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter, typeFilter, searchQuery]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchEmployees();
    }, 400);
    return () => clearTimeout(timer);
  }, [fetchEmployees]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(0);
    fetchEmployees();
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this employee?')) {
      try {
        await employeeService.deleteEmployee(id);
        toast.success('Employee deleted successfully');
        fetchEmployees();
      } catch (error) {
        toast.error('Failed to delete employee');
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-2xl font-bold text-crm-text">Employee Directory</h1>
            <span className="bg-crm-primary/10 text-crm-primary px-2.5 py-0.5 rounded-full text-xs font-semibold">
              {totalElements} Total
            </span>
          </div>
          <p className="text-crm-muted text-sm">Manage organization employees and contractors.</p>
        </div>
        <button
          onClick={() => navigate('/hr/employees/new')}
          className="flex items-center gap-2 px-4 py-2 bg-crm-primary text-white rounded-lg hover:bg-crm-primary/90 transition-colors shadow-lg shadow-crm-primary/20 text-sm font-medium"
        >
          <Plus className="w-4 h-4" />
          Add Employee
        </button>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between bg-crm-card p-4 rounded-xl border border-crm-border shadow-sm">
        <form onSubmit={handleSearch} className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-crm-muted" />
          <input
            type="text"
            placeholder="Search by name, code, or email..."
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
                setStatusFilter(e.target.value as EmploymentStatus | '');
                setPage(0);
              }}
              className="bg-crm-surface border border-crm-border text-crm-text text-sm rounded-lg pl-10 pr-8 py-2 focus:outline-none focus:border-crm-primary transition-colors appearance-none"
            >
              <option value="">All Statuses</option>
              <option value="ACTIVE">Active</option>
              <option value="PROBATION">Probation</option>
              <option value="NOTICE_PERIOD">Notice Period</option>
              <option value="TERMINATED">Terminated</option>
              <option value="RESIGNED">Resigned</option>
            </select>
          </div>
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-crm-muted" />
            <select
              value={typeFilter}
              onChange={(e) => {
                setTypeFilter(e.target.value as EmploymentType | '');
                setPage(0);
              }}
              className="bg-crm-surface border border-crm-border text-crm-text text-sm rounded-lg pl-10 pr-8 py-2 focus:outline-none focus:border-crm-primary transition-colors appearance-none"
            >
              <option value="">All Types</option>
              <option value="FULL_TIME">Full Time</option>
              <option value="PART_TIME">Part Time</option>
              <option value="CONTRACT">Contract</option>
              <option value="INTERN">Intern</option>
              <option value="FREELANCER">Freelancer</option>
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-crm-card rounded-xl border border-crm-border overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-crm-muted">
            <thead className="text-xs uppercase bg-crm-surface/50 border-b border-crm-border text-crm-muted font-semibold sticky top-0">
              <tr>
                <th className="px-6 py-4">Employee</th>
                <th className="px-6 py-4">Department & Role</th>
                <th className="px-6 py-4">Status & Type</th>
                <th className="px-6 py-4">Joining Date</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-crm-muted">Loading employees...</td>
                </tr>
              ) : employees.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-crm-muted">No employees found.</td>
                </tr>
              ) : (
                employees.map((emp) => (
                  <tr key={emp.id} className="border-b border-crm-border hover:bg-crm-surface/70 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        {emp.profilePhoto ? (
                          <img src={emp.profilePhoto} alt={emp.fullName} className="w-10 h-10 rounded-full object-cover" />
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-crm-primary/10 text-crm-primary flex items-center justify-center font-bold">
                            {emp.firstName.charAt(0)}{emp.lastName.charAt(0)}
                          </div>
                        )}
                        <div>
                          <div className="font-medium text-crm-text">{emp.fullName}</div>
                          <div className="text-xs text-crm-muted mt-0.5">{emp.employeeCode} • {emp.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-crm-text font-medium">{emp.designation}</div>
                      <div className="text-xs text-crm-muted mt-0.5 flex flex-col gap-1"><span>{emp.department}</span>{emp.role && <span className="inline-block px-1.5 py-0.5 bg-crm-primary/10 text-crm-primary rounded font-medium text-[10px] w-max">{emp.role.replace('_', ' ')}</span>}</div>
                    </td>
                    <td className="px-6 py-4">
                      <EmployeeStatusBadge status={emp.employmentStatus} />
                      <div className="text-xs text-crm-muted mt-1">{emp.employmentType.replace('_', ' ')}</div>
                    </td>
                    <td className="px-6 py-4">
                      {new Date(emp.joiningDate).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => navigate(`/hr/employees/${emp.id}`)}
                          className="p-1.5 bg-crm-surface hover:bg-crm-primary/20 text-crm-muted hover:text-crm-primary rounded transition-colors"
                          title="View Details"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </button>
                        {!(currentUser?.role === 'HR_MANAGER' && (emp.role === 'ADMIN' || emp.role === 'ROLE_ADMIN')) && (
                          <>
                            <button
                              onClick={() => navigate(`/hr/employees/${emp.id}/edit`)}
                              className="p-1.5 bg-crm-surface hover:bg-crm-warning/20 text-crm-muted hover:text-crm-warning rounded transition-colors"
                              title="Edit"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDelete(emp.id)}
                              className="p-1.5 bg-crm-surface hover:bg-crm-danger/20 text-crm-muted hover:text-crm-danger rounded transition-colors"
                              title="Delete"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </>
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
