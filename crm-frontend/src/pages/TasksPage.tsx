import React, { useState, useEffect, useContext } from 'react';
import {
  useReactTable,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  flexRender,
  ColumnDef,
  SortingState,
} from '@tanstack/react-table';
import { Plus, Search, Edit2, Trash2, ClipboardList, X, Eye, ArrowUpCircle } from 'lucide-react';
import { AuthContext } from '../features/auth/context/AuthContext';
import { api } from '../services/api';
import toast from 'react-hot-toast';
import clsx from 'clsx';
import { ActivityTimeline } from '../features/activity/components/ActivityTimeline';

export interface TaskItem {
  id: number;
  taskCode: string;
  title: string;
  description?: string;
  taskType: string;
  priority: string;
  status: string;
  startDate: string;
  dueDate: string;
  estimatedHours?: number;
  actualHours?: number;
  remarks?: string;
  completionFeedback?: string;
  companyName?: string;
  customerId?: number;
  assignedToId?: number;
  assignedToName?: string;
}

interface OptionItem {
  id: number;
  name: string;
}

const EMPTY_FORM = {
  title: '',
  description: '',
  taskType: 'GENERAL',
  priority: 'MEDIUM',
  startDate: new Date().toISOString().split('T')[0],
  dueDate: new Date().toISOString().split('T')[0],
  estimatedHours: '8',
  customerId: '',
  assignedToId: '',
  remarks: '',
};

export const TasksPage: React.FC = () => {
  const auth = useContext(AuthContext);
  const userRole = auth?.currentUser?.role || 'SUPPORT';

  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [globalFilter, setGlobalFilter] = useState('');

  // Dropdown options
  const [customers, setCustomers] = useState<OptionItem[]>([]);
  const [users, setUsers] = useState<OptionItem[]>([]);

  // ── Create Modal ──────────────────────────────────────────────────────────
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [createSubmitting, setCreateSubmitting] = useState(false);
  const [createFormData, setCreateFormData] = useState({ ...EMPTY_FORM });

  // ── Edit Modal ────────────────────────────────────────────────────────────
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<TaskItem | null>(null);
  const [editSubmitting, setEditSubmitting] = useState(false);
  const [editFormData, setEditFormData] = useState({
    title: '',
    description: '',
    taskType: 'GENERAL',
    priority: 'MEDIUM',
    startDate: '',
    dueDate: '',
    estimatedHours: '8',
    actualHours: '0',
    remarks: '',
    customerId: '',
    assignedToId: '',
  });

  // ── View Modal (for Sales/Support to inspect their task) ──────────────────
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [viewingTask, setViewingTask] = useState<TaskItem | null>(null);

  // ── Update Status Modal (Sales / Support) ─────────────────────────────────
  const [isUpdateStatusModalOpen, setIsUpdateStatusModalOpen] = useState(false);
  const [statusUpdatingTask, setStatusUpdatingTask] = useState<TaskItem | null>(null);
  const [statusUpdateSubmitting, setStatusUpdateSubmitting] = useState(false);
  const [statusFormData, setStatusFormData] = useState({
    status: '',
    remarks: '',
    actualHours: '',
    completionFeedback: '',
  });

  // ── Delete Confirmation ───────────────────────────────────────────────────
  const [deletingTaskId, setDeletingTaskId] = useState<number | null>(null);
  const [deleteConfirming, setDeleteConfirming] = useState(false);

  // ─────────────────────────────────────────────────────────────────────────

  const fetchTasks = async () => {
    try {
      setLoading(true);
      setError(null);

      let endpoint = '/api/tasks/my';
      if (userRole === 'ADMIN') {
        endpoint = '/api/tasks';
      } else if (userRole === 'CRM_MANAGER') {
        endpoint = '/api/tasks/team';
      } else {
        // SALES, SUPPORT, HR_MANAGER, HR_EXECUTIVE → own tasks
        endpoint = '/api/tasks/my';
      }

      const res = await api.get(endpoint, { params: { page: 0, size: 100 } });
      const content = res.data?.data?.content || [];
      setTasks(content);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to fetch tasks from server');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, [userRole]);

  // ── Load dropdown options (customers + users) ─────────────────────────────
  const loadDropdownOptions = async (): Promise<{ custs: OptionItem[]; usrs: OptionItem[] }> => {
    let custs: OptionItem[] = [];
    let usrs: OptionItem[] = [];

    try {
      const custRes = await api.get('/api/customers', { params: { page: 0, size: 100 } });
      const custContent = custRes.data?.data?.content || [];
      custs = custContent.map((c: any) => ({
        id: c.id,
        name: c.companyName || c.contactPerson || `Customer #${c.id}`,
      }));
    } catch (e) {
      console.warn('Failed to fetch customers', e);
    }

    // Auto-seed a default customer if none exists
    if (custs.length === 0) {
      try {
        const createCustRes = await api.post('/api/customers', {
          companyName: 'Acme Corporation',
          contactPerson: 'Default Contact',
          email: 'contact@acme.com',
          phone: '+1 555-0199',
          city: 'New York',
          country: 'USA',
          customerType: 'BUSINESS',
          status: 'ACTIVE',
        });
        const created = createCustRes.data?.data;
        if (created) custs = [{ id: created.id, name: created.companyName }];
      } catch (err) {
        console.warn('Auto-create default customer failed', err);
      }
    }

    try {
      if (userRole === 'ADMIN' || userRole === 'SALES_MANAGER') {
        const userRes = await api.get('/api/users', { params: { page: 0, size: 100 } });
        const usrContent = userRes.data?.data?.content || [];
        
        // Prevent managers from assigning tasks to Admins
        const filteredUsers = userRole === 'SALES_MANAGER'
          ? usrContent.filter((u: any) => u.role !== 'ADMIN')
          : usrContent;

        usrs = filteredUsers.map((u: any) => ({
          id: u.id,
          name: `${u.firstName || ''} ${u.lastName || ''}`.trim() || u.email,
        }));
      }
    } catch (e) {
      usrs = [{ id: 1, name: 'Assigned User' }];
    }

    setCustomers(custs);
    setUsers(usrs);
    return { custs, usrs };
  };

  // ── CREATE ─────────────────────────────────────────────────────────────────
  const openCreateModal = async () => {
    const { custs, usrs } = await loadDropdownOptions();
    const today = new Date().toISOString().split('T')[0];
    setCreateFormData({
      ...EMPTY_FORM,
      startDate: today,
      dueDate: today,
      customerId: custs.length > 0 ? String(custs[0].id) : '',
      assignedToId: usrs.length > 0 ? String(usrs[0].id) : '',
    });
    setIsCreateModalOpen(true);
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!createFormData.title.trim()) {
      toast.error('Task title is required');
      return;
    }
    try {
      setCreateSubmitting(true);
      const payload = {
        title: createFormData.title.trim(),
        description: createFormData.description.trim(),
        taskType: createFormData.taskType,
        priority: createFormData.priority,
        status: 'NEW',
        startDate: createFormData.startDate,
        dueDate: createFormData.dueDate,
        estimatedHours: parseFloat(createFormData.estimatedHours) || 0,
        customerId: Number(createFormData.customerId) || (customers[0]?.id ?? 1),
        assignedToId: Number(createFormData.assignedToId) || (users[0]?.id ?? 1),
        remarks: createFormData.remarks.trim() || null,
      };

      await api.post('/api/tasks', payload);
      toast.success('Task created successfully!');
      setIsCreateModalOpen(false);
      fetchTasks();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to create task');
    } finally {
      setCreateSubmitting(false);
    }
  };

  // ── EDIT ───────────────────────────────────────────────────────────────────
  const openEditModal = async (task: TaskItem) => {
    await loadDropdownOptions();
    setEditingTask(task);
    setEditFormData({
      title: task.title,
      description: task.description || '',
      taskType: task.taskType,
      priority: task.priority,
      startDate: task.startDate,
      dueDate: task.dueDate,
      estimatedHours: task.estimatedHours != null ? String(task.estimatedHours) : '0',
      actualHours: task.actualHours != null ? String(task.actualHours) : '0',
      remarks: task.remarks || '',
      customerId: task.customerId != null ? String(task.customerId) : '',
      assignedToId: task.assignedToId != null ? String(task.assignedToId) : '',
    });
    setIsEditModalOpen(true);
  };

  const handleUpdateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTask) return;
    if (!editFormData.title.trim()) {
      toast.error('Task title is required');
      return;
    }
    try {
      setEditSubmitting(true);
      const payload = {
        title: editFormData.title.trim(),
        description: editFormData.description.trim() || null,
        taskType: editFormData.taskType,
        priority: editFormData.priority,
        startDate: editFormData.startDate,
        dueDate: editFormData.dueDate,
        estimatedHours: parseFloat(editFormData.estimatedHours) || 0,
        actualHours: parseFloat(editFormData.actualHours) || 0,
        remarks: editFormData.remarks.trim() || null,
        customerId: Number(editFormData.customerId) || null,
        assignedToId: Number(editFormData.assignedToId) || null,
      };

      await api.put(`/api/tasks/${editingTask.id}`, payload);
      toast.success('Task updated successfully!');
      setIsEditModalOpen(false);
      setEditingTask(null);
      fetchTasks();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to update task');
    } finally {
      setEditSubmitting(false);
    }
  };

  // ── DELETE ─────────────────────────────────────────────────────────────────
  const openDeleteConfirm = (taskId: number) => {
    setDeletingTaskId(taskId);
  };

  const handleDeleteTask = async () => {
    if (deletingTaskId == null) return;
    try {
      setDeleteConfirming(true);
      await api.delete(`/api/tasks/${deletingTaskId}`);
      toast.success('Task deleted successfully!');
      setDeletingTaskId(null);
      fetchTasks();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to delete task');
    } finally {
      setDeleteConfirming(false);
    }
  };

  // ── VIEW ──────────────────────────────────────────────────────────────────
  const openViewModal = (task: TaskItem) => {
    setViewingTask(task);
    setIsViewModalOpen(true);
  };

  // ── UPDATE STATUS (Sales / Support) ───────────────────────────────────────
  const openUpdateStatusModal = (task: TaskItem) => {
    setStatusUpdatingTask(task);
    setStatusFormData({
      status: task.status,
      remarks: task.remarks || '',
      actualHours: task.actualHours != null ? String(task.actualHours) : '',
      completionFeedback: '',
    });
    setIsUpdateStatusModalOpen(true);
  };

  const handleUpdateStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!statusUpdatingTask) return;
    if (statusFormData.status === 'COMPLETED' && !statusFormData.completionFeedback.trim()) {
      toast.error('Completion feedback is required when marking task as COMPLETED');
      return;
    }
    try {
      setStatusUpdateSubmitting(true);
      const payload: Record<string, any> = {
        status: statusFormData.status,
        remarks: statusFormData.remarks.trim() || null,
        actualHours: statusFormData.actualHours ? parseFloat(statusFormData.actualHours) : null,
      };
      if (statusFormData.status === 'COMPLETED') {
        payload.completionFeedback = statusFormData.completionFeedback.trim();
      }
      await api.patch(`/api/tasks/${statusUpdatingTask.id}/status`, payload);
      toast.success('Task status updated successfully!');
      setIsUpdateStatusModalOpen(false);
      setStatusUpdatingTask(null);
      fetchTasks();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to update task status');
    } finally {
      setStatusUpdateSubmitting(false);
    }
  };

  // ── TABLE COLUMNS ──────────────────────────────────────────────────────────
  const columns: ColumnDef<TaskItem>[] = [
    {
      accessorKey: 'taskCode',
      header: 'Task Code',
      cell: ({ row }) => (
        <span className="font-mono text-xs font-bold text-crm-primary">
          {row.original.taskCode || `TASK-${row.original.id}`}
        </span>
      ),
    },
    {
      accessorKey: 'title',
      header: 'Task Title',
      cell: ({ row }) => (
        <div>
          <p className="font-medium text-crm-text truncate max-w-xs">{row.original.title}</p>
          {row.original.description && (
            <p className="text-xs text-crm-muted truncate max-w-xs">{row.original.description}</p>
          )}
        </div>
      ),
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => {
        const status = row.original.status || 'NEW';
        return (
          <span
            className={clsx(
              'px-2.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wider',
              status === 'NEW' && 'bg-crm-border text-crm-text',
              status === 'ASSIGNED' && 'bg-blue-500/15 text-blue-400',
              status === 'IN_PROGRESS' && 'bg-purple-500/15 text-purple-400',
              status === 'ON_HOLD' && 'bg-amber-500/15 text-amber-400',
              status === 'COMPLETED' && 'bg-emerald-500/15 text-emerald-400',
              status === 'CANCELLED' && 'bg-red-500/15 text-red-400'
            )}
          >
            {status.replace('_', ' ')}
          </span>
        );
      },
    },
    {
      accessorKey: 'priority',
      header: 'Priority',
      cell: ({ row }) => {
        const priority = row.original.priority || 'MEDIUM';
        return (
          <span
            className={clsx(
              'px-2.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wider',
              priority === 'LOW' && 'bg-crm-border text-crm-text',
              priority === 'MEDIUM' && 'bg-yellow-500/15 text-yellow-500',
              priority === 'HIGH' && 'bg-orange-500/15 text-orange-500',
              priority === 'URGENT' && 'bg-red-500/15 text-red-500'
            )}
          >
            {priority}
          </span>
        );
      },
    },
    {
      accessorKey: 'assignedToName',
      header: 'Assignee',
      cell: ({ row }) => (
        <span className="text-sm text-crm-muted">{row.original.assignedToName || 'Unassigned'}</span>
      ),
    },
    {
      accessorKey: 'dueDate',
      header: 'Due Date',
      cell: ({ row }) => {
        const isSameDay =
          row.original.startDate &&
          row.original.dueDate &&
          row.original.startDate === row.original.dueDate;
        return (
          <div className="flex items-center gap-1.5">
            <span className="text-sm text-crm-muted">{row.original.dueDate}</span>
            {isSameDay && (
              <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30">
                Same Day
              </span>
            )}
          </div>
        );
      },
    },
    {
      id: 'actions',
      header: '',
      cell: ({ row }) => {
        const task = row.original;
        const canEditDelete = userRole === 'ADMIN' || userRole === 'SALES_MANAGER';
        const canUpdateStatus = userRole === 'SALES' || userRole === 'SUPPORT';

        return (
          <div className="flex items-center gap-2 justify-end">
            {/* View button — visible to all roles */}
            <button
              title="View Task"
              onClick={() => openViewModal(task)}
              className="p-1.5 text-crm-muted hover:text-crm-primary rounded hover:bg-crm-surface transition-colors"
            >
              <Eye className="w-4 h-4" />
            </button>

            {/* Update Status — Sales & Support only */}
            {canUpdateStatus && task.status !== 'COMPLETED' && task.status !== 'CANCELLED' && (
              <button
                title="Update Status"
                onClick={() => openUpdateStatusModal(task)}
                className="p-1.5 text-crm-muted hover:text-emerald-400 rounded hover:bg-crm-surface transition-colors"
              >
                <ArrowUpCircle className="w-4 h-4" />
              </button>
            )}

            {/* Edit — only Admin & Manager */}
            {canEditDelete && (
              <button
                title="Edit Task"
                onClick={() => openEditModal(task)}
                className="p-1.5 text-crm-muted hover:text-crm-text rounded hover:bg-crm-surface transition-colors"
              >
                <Edit2 className="w-4 h-4" />
              </button>
            )}

            {/* Delete — only Admin & Manager */}
            {canEditDelete && (
              <button
                title="Delete Task"
                onClick={() => openDeleteConfirm(task.id)}
                className="p-1.5 text-crm-muted hover:text-crm-danger rounded hover:bg-crm-surface transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        );
      },
    },
  ];

  const table = useReactTable({
    data: tasks,
    columns,
    state: { sorting, globalFilter },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    initialState: { pagination: { pageSize: 10 } },
  });

  // ── shared input/select classes ────────────────────────────────────────────
  const inputCls =
    'w-full bg-crm-surface border border-crm-border rounded-lg px-3 py-2 text-sm text-crm-text focus:border-crm-primary focus:outline-none';
  const labelCls = 'block text-xs font-semibold text-crm-muted uppercase mb-1';

  return (
    <div className="h-full flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-crm-text mb-1">Tasks</h1>
          <p className="text-crm-muted text-sm">
            {userRole === 'ADMIN' && 'Organization-wide tasks management'}
            {userRole === 'SALES_MANAGER' && 'Team assigned tasks & work items'}
            {(userRole === 'SALES' || userRole === 'SUPPORT') && 'My assigned tasks'}
          </p>
        </div>
        {(userRole === 'ADMIN' || userRole === 'SALES_MANAGER') && (
          <button
            onClick={openCreateModal}
            className="bg-crm-primary hover:bg-crm-primary-hover text-white flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors shadow-lg shadow-crm-primary/20"
          >
            <Plus className="w-4 h-4" />
            New Task
          </button>
        )}
      </div>

      {/* Table Card */}
      <div className="crm-card flex-1 flex flex-col min-h-0">
        {/* Toolbar */}
        <div className="p-4 border-b border-crm-border flex items-center justify-between gap-4 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-crm-muted" />
            <input
              value={globalFilter ?? ''}
              onChange={e => setGlobalFilter(e.target.value)}
              placeholder="Search tasks..."
              className="w-full bg-crm-surface border border-crm-border rounded-lg pl-9 pr-4 py-2 text-sm text-crm-text placeholder:text-crm-muted focus:outline-none focus:border-crm-primary transition-colors"
            />
          </div>
        </div>

        {/* Table Body */}
        <div className="flex-1 overflow-auto custom-scrollbar">
          {loading ? (
            <div className="flex items-center justify-center h-48 text-crm-muted text-sm gap-3">
              <div className="w-5 h-5 border-2 border-crm-primary border-t-transparent rounded-full animate-spin" />
              Loading tasks…
            </div>
          ) : error ? (
            <div className="flex items-center justify-center h-48 text-red-400 text-sm">
              {error}
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead className="bg-crm-card sticky top-0 z-10 shadow-sm border-b border-crm-border">
                {table.getHeaderGroups().map(headerGroup => (
                  <tr key={headerGroup.id}>
                    {headerGroup.headers.map(header => (
                      <th
                        key={header.id}
                        className="py-3 px-4 text-xs font-semibold text-crm-muted uppercase tracking-wider whitespace-nowrap"
                      >
                        {header.isPlaceholder ? null : (
                          <div
                            className={clsx(
                              header.column.getCanSort() && 'cursor-pointer select-none flex items-center gap-1'
                            )}
                            onClick={header.column.getToggleSortingHandler()}
                          >
                            {flexRender(header.column.columnDef.header, header.getContext())}
                          </div>
                        )}
                      </th>
                    ))}
                  </tr>
                ))}
              </thead>
              <tbody>
                {table.getRowModel().rows.length === 0 ? (
                  <tr>
                    <td colSpan={columns.length}>
                      <div className="flex flex-col items-center justify-center gap-4 py-20 text-crm-muted">
                        <ClipboardList className="w-14 h-14 opacity-20" />
                        <div className="text-center">
                          <p className="font-semibold text-crm-text text-base mb-1">No tasks found</p>
                          <p className="text-sm">No active tasks exist for your role view.</p>
                        </div>
                      </div>
                    </td>
                  </tr>
                ) : (
                  table.getRowModel().rows.map(row => (
                    <tr
                      key={row.id}
                      className="border-b border-crm-border/50 hover:bg-crm-surface/50 transition-colors"
                    >
                      {row.getVisibleCells().map(cell => (
                        <td key={cell.id} className="py-3 px-4">
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </td>
                      ))}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>

        {/* Pagination Footer */}
        {!loading && !error && (
          <div className="p-4 border-t border-crm-border flex items-center justify-between text-sm text-crm-muted">
            <span>
              {tasks.length === 0
                ? 'No tasks found'
                : `Showing ${table.getRowModel().rows.length} of ${tasks.length} tasks`}
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => table.previousPage()}
                disabled={!table.getCanPreviousPage()}
                className="px-3 py-1 rounded bg-crm-surface border border-crm-border disabled:opacity-40 hover:bg-crm-card transition-colors"
              >
                Previous
              </button>
              <span className="px-2">
                Page {table.getState().pagination.pageIndex + 1} of {Math.max(table.getPageCount(), 1)}
              </span>
              <button
                onClick={() => table.nextPage()}
                disabled={!table.getCanNextPage()}
                className="px-3 py-1 rounded bg-crm-surface border border-crm-border disabled:opacity-40 hover:bg-crm-card transition-colors"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ══════════════════════════════════════════════════════════════════════
          CREATE TASK MODAL
      ══════════════════════════════════════════════════════════════════════ */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="crm-card w-full max-w-lg p-6 relative flex flex-col gap-4 border border-crm-border shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-crm-border pb-3">
              <h3 className="text-lg font-bold text-crm-text">Create New Task</h3>
              <button onClick={() => setIsCreateModalOpen(false)} className="text-crm-muted hover:text-crm-text p-1 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateTask} className="space-y-4">
              <div>
                <label className={labelCls}>Title *</label>
                <input
                  type="text"
                  required
                  value={createFormData.title}
                  onChange={e => setCreateFormData({ ...createFormData, title: e.target.value })}
                  placeholder="Task title..."
                  className={inputCls}
                />
              </div>

              <div>
                <label className={labelCls}>Description</label>
                <textarea maxLength={500}
                  rows={2}
                  value={createFormData.description}
                  onChange={e => setCreateFormData({ ...createFormData, description: e.target.value })}
                  placeholder="Task description..."
                  className={inputCls}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Customer *</label>
                  <select
                    value={createFormData.customerId}
                    onChange={e => setCreateFormData({ ...createFormData, customerId: e.target.value })}
                    className={inputCls}
                  >
                    {customers.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={labelCls}>Assign To *</label>
                  <select
                    value={createFormData.assignedToId}
                    onChange={e => setCreateFormData({ ...createFormData, assignedToId: e.target.value })}
                    className={inputCls}
                  >
                    {users.map(u => (
                      <option key={u.id} value={u.id}>{u.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Task Type</label>
                  <select
                    value={createFormData.taskType}
                    onChange={e => setCreateFormData({ ...createFormData, taskType: e.target.value })}
                    className={inputCls}
                  >
                    <option value="GENERAL">GENERAL</option>
                    <option value="FOLLOW_UP">FOLLOW UP</option>
                    <option value="CALL">CALL</option>
                    <option value="EMAIL">EMAIL</option>
                    <option value="MEETING">MEETING</option>
                    <option value="VISIT">VISIT</option>
                  </select>
                </div>

                <div>
                  <label className={labelCls}>Priority</label>
                  <select
                    value={createFormData.priority}
                    onChange={e => setCreateFormData({ ...createFormData, priority: e.target.value })}
                    className={inputCls}
                  >
                    <option value="LOW">LOW</option>
                    <option value="MEDIUM">MEDIUM</option>
                    <option value="HIGH">HIGH</option>
                    <option value="URGENT">URGENT</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Start Date</label>
                  <input
                    type="date"
                    required
                    min={new Date().toISOString().split('T')[0]}
                    value={createFormData.startDate}
                    onChange={e => {
                      const newStart = e.target.value;
                      setCreateFormData(prev => ({
                        ...prev,
                        startDate: newStart,
                        dueDate: prev.dueDate < newStart ? newStart : prev.dueDate,
                      }));
                    }}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Due Date</label>
                  <input
                    type="date"
                    required
                    min={createFormData.startDate}
                    value={createFormData.dueDate}
                    onChange={e => setCreateFormData({ ...createFormData, dueDate: e.target.value })}
                    className={inputCls}
                  />
                </div>
              </div>

              <div>
                <label className={labelCls}>Estimated Hours</label>
                <input
                  type="number"
                  min="0"
                  step="0.5"
                  value={createFormData.estimatedHours}
                  onChange={e => setCreateFormData({ ...createFormData, estimatedHours: e.target.value })}
                  className={inputCls}
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-crm-border">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-crm-surface border border-crm-border text-sm text-crm-muted hover:text-crm-text"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createSubmitting}
                  className="px-4 py-2 rounded-lg bg-crm-primary hover:bg-crm-primary-hover text-white text-sm font-medium transition-colors"
                >
                  {createSubmitting ? 'Creating...' : 'Create Task'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          EDIT TASK MODAL  (Admin & Manager only)
      ══════════════════════════════════════════════════════════════════════ */}
      {isEditModalOpen && editingTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="crm-card w-full max-w-lg p-6 relative flex flex-col gap-4 border border-crm-border shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-crm-border pb-3">
              <div>
                <h3 className="text-lg font-bold text-crm-text">Edit Task</h3>
                <p className="text-xs text-crm-muted mt-0.5">{editingTask.taskCode}</p>
              </div>
              <button
                onClick={() => { setIsEditModalOpen(false); setEditingTask(null); }}
                className="text-crm-muted hover:text-crm-text p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdateTask} className="space-y-4">
              <div>
                <label className={labelCls}>Title *</label>
                <input
                  type="text"
                  required
                  value={editFormData.title}
                  onChange={e => setEditFormData({ ...editFormData, title: e.target.value })}
                  className={inputCls}
                />
              </div>

              <div>
                <label className={labelCls}>Description</label>
                <textarea maxLength={500}
                  rows={2}
                  value={editFormData.description}
                  onChange={e => setEditFormData({ ...editFormData, description: e.target.value })}
                  className={inputCls}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Task Type</label>
                  <select
                    value={editFormData.taskType}
                    onChange={e => setEditFormData({ ...editFormData, taskType: e.target.value })}
                    className={inputCls}
                  >
                    <option value="GENERAL">GENERAL</option>
                    <option value="FOLLOW_UP">FOLLOW UP</option>
                    <option value="CALL">CALL</option>
                    <option value="EMAIL">EMAIL</option>
                    <option value="MEETING">MEETING</option>
                    <option value="VISIT">VISIT</option>
                  </select>
                </div>

                <div>
                  <label className={labelCls}>Priority</label>
                  <select
                    value={editFormData.priority}
                    onChange={e => setEditFormData({ ...editFormData, priority: e.target.value })}
                    className={inputCls}
                  >
                    <option value="LOW">LOW</option>
                    <option value="MEDIUM">MEDIUM</option>
                    <option value="HIGH">HIGH</option>
                    <option value="URGENT">URGENT</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Start Date</label>
                  <input
                    type="date"
                    required
                    min={new Date().toISOString().split('T')[0]}
                    value={editFormData.startDate}
                    onChange={e => {
                      const newStart = e.target.value;
                      setEditFormData(prev => ({
                        ...prev,
                        startDate: newStart,
                        dueDate: prev.dueDate < newStart ? newStart : prev.dueDate,
                      }));
                    }}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Due Date</label>
                  <input
                    type="date"
                    required
                    min={editFormData.startDate}
                    value={editFormData.dueDate}
                    onChange={e => setEditFormData({ ...editFormData, dueDate: e.target.value })}
                    className={inputCls}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Related Customer</label>
                  <select
                    value={editFormData.customerId}
                    onChange={e => setEditFormData({ ...editFormData, customerId: e.target.value })}
                    className={inputCls}
                  >
                    <option value="">None</option>
                    {customers.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Assign To</label>
                  <select
                    value={editFormData.assignedToId}
                    onChange={e => setEditFormData({ ...editFormData, assignedToId: e.target.value })}
                    className={inputCls}
                  >
                    <option value="">Unassigned</option>
                    {users.map(u => (
                      <option key={u.id} value={u.id}>{u.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Estimated Hours</label>
                  <input
                    type="number"
                    min="0"
                    step="0.5"
                    value={editFormData.estimatedHours}
                    onChange={e => setEditFormData({ ...editFormData, estimatedHours: e.target.value })}
                    className={inputCls}
                  />
                </div>
              </div>

              <div>
                <label className={labelCls}>Remarks</label>
                <textarea maxLength={500}
                  rows={2}
                  value={editFormData.remarks}
                  onChange={e => setEditFormData({ ...editFormData, remarks: e.target.value })}
                  placeholder="Optional remarks..."
                  className={inputCls}
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-crm-border">
                <button
                  type="button"
                  onClick={() => { setIsEditModalOpen(false); setEditingTask(null); }}
                  className="px-4 py-2 rounded-lg bg-crm-surface border border-crm-border text-sm text-crm-muted hover:text-crm-text"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={editSubmitting}
                  className="px-4 py-2 rounded-lg bg-crm-primary hover:bg-crm-primary-hover text-white text-sm font-medium transition-colors"
                >
                  {editSubmitting ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          VIEW TASK MODAL  (All roles — read-only detail view)
      ══════════════════════════════════════════════════════════════════════ */}
      {isViewModalOpen && viewingTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="crm-card w-full max-w-2xl p-6 relative flex flex-col gap-4 border border-crm-border shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-crm-border pb-3">
              <div>
                <h3 className="text-lg font-bold text-crm-text">Task Details</h3>
                <p className="text-xs text-crm-muted mt-0.5 font-mono">{viewingTask.taskCode}</p>
              </div>
              <button onClick={() => setIsViewModalOpen(false)} className="text-crm-muted hover:text-crm-text p-1 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-sm">
              <div>
                <p className="text-xs text-crm-muted uppercase font-semibold mb-0.5">Title</p>
                <p className="text-crm-text font-medium">{viewingTask.title}</p>
              </div>
              {viewingTask.description && (
                <div>
                  <p className="text-xs text-crm-muted uppercase font-semibold mb-0.5">Description</p>
                  <p className="text-crm-text">{viewingTask.description}</p>
                </div>
              )}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-xs text-crm-muted uppercase font-semibold mb-0.5">Status</p>
                  <span className={clsx(
                    'px-2 py-0.5 rounded-full text-xs font-semibold uppercase',
                    viewingTask.status === 'NEW' && 'bg-crm-border text-crm-text',
                    viewingTask.status === 'ASSIGNED' && 'bg-blue-500/15 text-blue-400',
                    viewingTask.status === 'IN_PROGRESS' && 'bg-purple-500/15 text-purple-400',
                    viewingTask.status === 'ON_HOLD' && 'bg-amber-500/15 text-amber-400',
                    viewingTask.status === 'COMPLETED' && 'bg-emerald-500/15 text-emerald-400',
                    viewingTask.status === 'CANCELLED' && 'bg-red-500/15 text-red-400',
                  )}>
                    {viewingTask.status.replace('_', ' ')}
                  </span>
                </div>
                <div>
                  <p className="text-xs text-crm-muted uppercase font-semibold mb-0.5">Priority</p>
                  <span className={clsx(
                    'px-2 py-0.5 rounded-full text-xs font-semibold uppercase',
                    viewingTask.priority === 'LOW' && 'bg-crm-border text-crm-text',
                    viewingTask.priority === 'MEDIUM' && 'bg-yellow-500/15 text-yellow-500',
                    viewingTask.priority === 'HIGH' && 'bg-orange-500/15 text-orange-500',
                    viewingTask.priority === 'URGENT' && 'bg-red-500/15 text-red-500',
                  )}>
                    {viewingTask.priority}
                  </span>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-xs text-crm-muted uppercase font-semibold mb-0.5">Type</p>
                  <p className="text-crm-text">{viewingTask.taskType}</p>
                </div>
                <div>
                  <p className="text-xs text-crm-muted uppercase font-semibold mb-0.5">Assignee</p>
                  <p className="text-crm-text">{viewingTask.assignedToName || 'Unassigned'}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-xs text-crm-muted uppercase font-semibold mb-0.5">Start Date</p>
                  <p className="text-crm-text">{viewingTask.startDate}</p>
                </div>
                <div>
                  <p className="text-xs text-crm-muted uppercase font-semibold mb-0.5">Due Date</p>
                  <div className="flex items-center gap-1.5">
                    <p className="text-crm-text">{viewingTask.dueDate}</p>
                    {viewingTask.startDate === viewingTask.dueDate && (
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30">
                        Same Day
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-xs text-crm-muted uppercase font-semibold mb-0.5">Estimated Hours</p>
                  <p className="text-crm-text">{viewingTask.estimatedHours != null ? viewingTask.estimatedHours : '-'}</p>
                </div>
                <div>
                  <p className="text-xs text-crm-muted uppercase font-semibold mb-0.5">Actual Hours</p>
                  <p className="text-crm-text">{viewingTask.actualHours != null ? viewingTask.actualHours : '-'}</p>
                </div>
              </div>

              {viewingTask.companyName && (
                <div>
                  <p className="text-xs text-crm-muted uppercase font-semibold mb-0.5">Customer</p>
                  <p className="text-crm-text">{viewingTask.companyName}</p>
                </div>
              )}
              {viewingTask.remarks && (
                <div>
                  <p className="text-xs text-crm-muted uppercase font-semibold mb-0.5">Remarks</p>
                  <p className="text-crm-text">{viewingTask.remarks}</p>
                </div>
              )}
              {viewingTask.completionFeedback && (
                <div>
                  <p className="text-xs text-crm-muted uppercase font-semibold mb-0.5">Completion Feedback</p>
                  <p className="text-crm-text bg-crm-surface/50 p-2 rounded border border-crm-border mt-1">{viewingTask.completionFeedback}</p>
                </div>
              )}
            </div>
            
            <div className="mt-4 pt-4 border-t border-crm-border">
              <h3 className="text-sm font-semibold text-crm-text mb-3 uppercase tracking-wider text-crm-muted">Activity Timeline</h3>
              <div className="bg-crm-surface rounded-xl border border-crm-border p-4">
                <ActivityTimeline entityType="TASK" entityId={viewingTask.id} />
              </div>
            </div>

            <div className="flex justify-end pt-4 border-t border-crm-border mt-4">
              <button
                onClick={() => setIsViewModalOpen(false)}
                className="px-4 py-2 rounded-lg bg-crm-surface border border-crm-border text-sm text-crm-muted hover:text-crm-text"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          UPDATE STATUS MODAL  (Sales & Support only)
      ══════════════════════════════════════════════════════════════════════ */}
      {isUpdateStatusModalOpen && statusUpdatingTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="crm-card w-full max-w-md p-6 relative flex flex-col gap-4 border border-crm-border shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-crm-border pb-3">
              <div>
                <h3 className="text-lg font-bold text-crm-text">Update Task Status</h3>
                <p className="text-xs text-crm-muted mt-0.5 font-mono">{statusUpdatingTask.taskCode}</p>
              </div>
              <button
                onClick={() => { setIsUpdateStatusModalOpen(false); setStatusUpdatingTask(null); }}
                className="text-crm-muted hover:text-crm-text p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Current status info */}
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-crm-surface border border-crm-border">
              <span className="text-xs text-crm-muted">Current Status:</span>
              <span className={clsx(
                'px-2 py-0.5 rounded-full text-xs font-semibold uppercase',
                statusUpdatingTask.status === 'NEW' && 'bg-crm-border text-crm-text',
                statusUpdatingTask.status === 'ASSIGNED' && 'bg-blue-500/15 text-blue-400',
                statusUpdatingTask.status === 'IN_PROGRESS' && 'bg-purple-500/15 text-purple-400',
                statusUpdatingTask.status === 'ON_HOLD' && 'bg-amber-500/15 text-amber-400',
              )}>
                {statusUpdatingTask.status.replace('_', ' ')}
              </span>
            </div>

            <form onSubmit={handleUpdateStatus} className="space-y-4">
              <div>
                <label className={labelCls}>New Status *</label>
                <select
                  required
                  value={statusFormData.status}
                  onChange={e => setStatusFormData({ ...statusFormData, status: e.target.value, completionFeedback: '' })}
                  className={inputCls}
                >
                  <option value="ASSIGNED">ASSIGNED</option>
                  <option value="IN_PROGRESS">IN PROGRESS</option>
                  <option value="ON_HOLD">ON HOLD</option>
                  <option value="COMPLETED">COMPLETED</option>
                </select>
              </div>

              {/* Completion Feedback — mandatory only when COMPLETED */}
              {statusFormData.status === 'COMPLETED' && (
                <div>
                  <label className={labelCls}>Completion Feedback * <span className="text-crm-danger">(Required)</span></label>
                  <textarea maxLength={500}
                    rows={3}
                    required
                    value={statusFormData.completionFeedback}
                    onChange={e => setStatusFormData({ ...statusFormData, completionFeedback: e.target.value })}
                    placeholder="Describe what was accomplished..."
                    className={inputCls}
                  />
                </div>
              )}

              <div>
                <label className={labelCls}>Actual Hours Spent</label>
                <input
                  type="number"
                  min="0"
                  step="0.5"
                  value={statusFormData.actualHours}
                  onChange={e => setStatusFormData({ ...statusFormData, actualHours: e.target.value })}
                  placeholder="e.g. 4.5"
                  className={inputCls}
                />
              </div>

              <div>
                <label className={labelCls}>Remarks / Notes</label>
                <textarea maxLength={500}
                  rows={2}
                  value={statusFormData.remarks}
                  onChange={e => setStatusFormData({ ...statusFormData, remarks: e.target.value })}
                  placeholder="Optional notes..."
                  className={inputCls}
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-crm-border">
                <button
                  type="button"
                  onClick={() => { setIsUpdateStatusModalOpen(false); setStatusUpdatingTask(null); }}
                  className="px-4 py-2 rounded-lg bg-crm-surface border border-crm-border text-sm text-crm-muted hover:text-crm-text"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={statusUpdateSubmitting}
                  className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium transition-colors"
                >
                  {statusUpdateSubmitting ? 'Updating...' : 'Update Status'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          DELETE CONFIRMATION MODAL  (Admin & Manager only)
      ══════════════════════════════════════════════════════════════════════ */}
      {deletingTaskId != null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="crm-card w-full max-w-sm p-6 border border-crm-border shadow-2xl">
            <div className="flex items-start gap-4 mb-6">
              <div className="flex-shrink-0 w-10 h-10 rounded-full bg-red-500/15 flex items-center justify-center">
                <Trash2 className="w-5 h-5 text-red-400" />
              </div>
              <div>
                <h3 className="text-base font-bold text-crm-text">Delete Task</h3>
                <p className="text-sm text-crm-muted mt-1">
                  This will permanently soft-delete the task. This action cannot be undone.
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setDeletingTaskId(null)}
                className="px-4 py-2 rounded-lg bg-crm-surface border border-crm-border text-sm text-crm-muted hover:text-crm-text"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteTask}
                disabled={deleteConfirming}
                className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-medium transition-colors"
              >
                {deleteConfirming ? 'Deleting...' : 'Delete Task'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

