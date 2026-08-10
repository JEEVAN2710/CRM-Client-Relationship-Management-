import React, { useState, useEffect } from "react";
import { UserCheck, CheckCircle2, Edit3, X, Search, Filter, Clock, Plus, AlertCircle } from "lucide-react";
import toast from "react-hot-toast";
import { hrTaskService, HrTask } from "../services/hrTaskService";
import { employeeService } from "../../employee/services/employeeService";
import { websocketService } from "../../../../services/websocketService";

export const HrWorkQueuePage: React.FC = () => {
  const [tasks, setTasks] = useState<HrTask[]>([]);
  const [employees, setEmployees] = useState<{ id: number; fullName: string; designation?: string }[]>([]);
  const [activeTab, setActiveTab] = useState<"ALL" | "PENDING" | "IN_PROGRESS" | "COMPLETED">("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  // Add Task State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskType, setNewTaskType] = useState("Task");
  const [newTaskPriority, setNewTaskPriority] = useState("MEDIUM");
  const [newTaskAssigneeId, setNewTaskAssigneeId] = useState<number | "">("");

  // Edit Task State
  const [editingTask, setEditingTask] = useState<HrTask | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editTaskType, setEditTaskType] = useState("Task");
  const [editPriority, setEditPriority] = useState<"LOW" | "MEDIUM" | "HIGH">("MEDIUM");
  const [editStatus, setEditStatus] = useState<"PENDING" | "IN_PROGRESS" | "COMPLETED">("PENDING");
  const [editAssigneeId, setEditAssigneeId] = useState<number | "">("");

  const loadTasks = async () => {
    try {
      const res = await hrTaskService.getTasks();
      const rawData = res.data?.data || res.data;
      const list = Array.isArray(rawData) ? rawData : [];
      setTasks(list);
    } catch (err) {
      toast.error("Failed to load HR tasks");
    }
  };

  const loadEmployees = async () => {
    try {
      const res = await employeeService.searchEmployees({ page: 0, size: 100 });
      const rawData = res.data?.content || (res.data as any)?.data?.content || [];
      setEmployees(rawData.map((e: any) => ({
        id: e.id,
        fullName: e.fullName || `${e.firstName} ${e.lastName}`,
        designation: e.designation
      })));
    } catch (err) {
      console.warn("Failed to load employees for assignment", err);
    }
  };

  useEffect(() => {
    loadTasks();
    loadEmployees();

    const unsubscribe = websocketService.subscribe('/topic/hr-tasks', () => {
      loadTasks();
    });

    return () => {
      unsubscribe();
    };
  }, []);

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    try {
      await hrTaskService.createTask({
        title: newTaskTitle,
        taskType: newTaskType,
        priority: newTaskPriority,
        assigneeId: newTaskAssigneeId ? Number(newTaskAssigneeId) : undefined
      });
      toast.success("Task created and assigned");
      setNewTaskTitle("");
      setNewTaskType("Task");
      setNewTaskPriority("MEDIUM");
      setNewTaskAssigneeId("");
      setIsAddModalOpen(false);
      loadTasks();
    } catch (err) {
      toast.error("Failed to create task");
    }
  };

  const handleEditClick = (task: HrTask) => {
    setEditingTask(task);
    setEditTitle(task.title);
    setEditTaskType(task.taskType || "Task");
    setEditPriority(task.priority);
    setEditStatus(task.status);
    setEditAssigneeId(task.assigneeId || "");
  };

  const handleUpdateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTask || !editTitle.trim()) return;
    try {
      await hrTaskService.updateTask(editingTask.id, {
        title: editTitle,
        taskType: editTaskType,
        priority: editPriority,
        status: editStatus,
        assigneeId: editAssigneeId ? Number(editAssigneeId) : undefined
      });
      toast.success("Task updated");
      setEditingTask(null);
      loadTasks();
    } catch (err) {
      toast.error("Failed to update task");
    }
  };

  const handleQuickStatusToggle = async (task: HrTask, newStatus: "PENDING" | "IN_PROGRESS" | "COMPLETED") => {
    try {
      await hrTaskService.updateTaskStatus(task.id, newStatus);
      toast.success(`Task status marked as ${newStatus.replace('_', ' ')}`);
      loadTasks();
    } catch (err) {
      toast.error("Failed to update status");
    }
  };

  const filteredTasks = tasks.filter((t) => {
    const matchesTab = activeTab === "ALL" || t.status === activeTab;
    const matchesQuery = !searchQuery.trim() || 
      t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (t.assigneeName && t.assigneeName.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (t.taskType && t.taskType.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesTab && matchesQuery;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "COMPLETED":
        return <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2.5 py-1 rounded-full text-xs font-semibold flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5" /> Completed</span>;
      case "IN_PROGRESS":
        return <span className="bg-blue-500/10 text-blue-400 border border-blue-500/20 px-2.5 py-1 rounded-full text-xs font-semibold flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> In Progress</span>;
      default:
        return <span className="bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2.5 py-1 rounded-full text-xs font-semibold flex items-center gap-1"><AlertCircle className="w-3.5 h-3.5" /> Pending</span>;
    }
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case "HIGH":
        return <span className="bg-red-500/10 text-red-400 border border-red-500/20 px-2 py-0.5 rounded text-[11px] font-extrabold uppercase">High</span>;
      case "MEDIUM":
        return <span className="bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2 py-0.5 rounded text-[11px] font-extrabold uppercase">Medium</span>;
      default:
        return <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded text-[11px] font-extrabold uppercase">Low</span>;
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-crm-surface/60 backdrop-blur-xl p-6 border border-crm-border rounded-2xl shadow-xl">
        <div>
          <h1 className="text-2xl font-black text-crm-text tracking-tight mb-1">HR Work Queue</h1>
          <p className="text-crm-muted text-xs font-medium">Manage, assign, and track HR tasks, onboarding, and reviews.</p>
        </div>
        <button 
          onClick={() => setIsAddModalOpen(true)}
          className="flex items-center gap-2 bg-gradient-to-r from-crm-primary to-indigo-600 text-white px-5 py-2.5 rounded-xl font-bold text-sm shadow-lg shadow-crm-primary/20 hover:opacity-90 transition-opacity"
        >
          <Plus className="w-4 h-4" />
          Add HR Task
        </button>
      </div>

      {/* Filter Tabs & Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1.5 bg-crm-surface border border-crm-border p-1 rounded-xl">
          {[
            { id: "ALL", label: "All Tasks", count: tasks.length },
            { id: "PENDING", label: "Pending", count: tasks.filter(t => t.status === "PENDING").length },
            { id: "IN_PROGRESS", label: "In Progress", count: tasks.filter(t => t.status === "IN_PROGRESS").length },
            { id: "COMPLETED", label: "Completed", count: tasks.filter(t => t.status === "COMPLETED").length },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                activeTab === tab.id
                  ? "bg-crm-primary text-white shadow-md shadow-crm-primary/20"
                  : "text-crm-muted hover:text-crm-text hover:bg-crm-card/50"
              }`}
            >
              <span>{tab.label}</span>
              <span className={`px-1.5 py-0.5 rounded-full text-[10px] ${activeTab === tab.id ? "bg-white/20 text-white" : "bg-crm-card text-crm-muted"}`}>
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative min-w-[240px]">
          <Search className="w-4 h-4 text-crm-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search HR tasks..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-crm-surface border border-crm-border rounded-xl text-xs text-crm-text focus:outline-none focus:border-crm-primary transition-colors"
          />
        </div>
      </div>

      {/* Task List Table / Cards */}
      <div className="bg-crm-surface border border-crm-border rounded-2xl shadow-xl overflow-hidden">
        {filteredTasks.length === 0 ? (
          <div className="p-12 text-center text-crm-muted">
            <CheckCircle2 className="w-12 h-12 mx-auto mb-3 opacity-40 text-crm-primary" />
            <p className="font-bold text-crm-text text-base mb-1">No HR tasks found</p>
            <p className="text-xs">There are no tasks matching your current filter criteria.</p>
          </div>
        ) : (
          <div className="divide-y divide-crm-border">
            {filteredTasks.map((task) => (
              <div 
                key={task.id}
                className="p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-crm-card/40 transition-colors group"
              >
                {/* Main Details */}
                <div className="flex items-start sm:items-center gap-3.5 min-w-0 flex-1">
                  {/* Status Toggle Button */}
                  <button
                    onClick={() => handleQuickStatusToggle(
                      task, 
                      task.status === "COMPLETED" ? "PENDING" : task.status === "PENDING" ? "IN_PROGRESS" : "COMPLETED"
                    )}
                    className="mt-0.5 sm:mt-0 cursor-pointer"
                    title="Click to toggle status"
                  >
                    {task.status === "COMPLETED" ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-400 fill-emerald-400/20 hover:scale-110 transition-transform" />
                    ) : (
                      <div className="w-5 h-5 rounded-full border-2 border-crm-border hover:border-crm-primary transition-colors flex items-center justify-center" />
                    )}
                  </button>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className={`font-semibold text-sm ${task.status === "COMPLETED" ? "line-through text-crm-muted" : "text-crm-text"}`}>
                        {task.title}
                      </span>
                      {getPriorityBadge(task.priority)}
                      <span className="text-[11px] font-semibold text-crm-muted bg-crm-card border border-crm-border px-2 py-0.5 rounded">
                        {task.taskType || "Task"}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 text-xs text-crm-muted">
                      <span className="flex items-center gap-1">
                        <UserCheck className="w-3.5 h-3.5 text-indigo-400" />
                        <span className="text-crm-text font-medium">{task.assigneeName || "Unassigned"}</span>
                      </span>
                    </div>
                  </div>
                </div>

                {/* Status & Action Buttons */}
                <div className="flex items-center gap-3 shrink-0 self-end sm:self-center">
                  {getStatusBadge(task.status)}

                  <button
                    onClick={() => handleEditClick(task)}
                    className="p-2 rounded-lg border border-crm-border bg-crm-surface text-crm-muted hover:text-crm-text hover:border-crm-primary transition-colors"
                    title="Edit Task"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Task Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-crm-card border border-crm-border p-6 rounded-2xl w-full max-w-md shadow-2xl">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-bold text-crm-text">Add HR Task</h2>
              <button onClick={() => setIsAddModalOpen(false)} className="text-crm-muted hover:text-crm-text">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddTask} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-crm-muted mb-1 uppercase tracking-wider">Task Title</label>
                <input 
                  type="text" 
                  autoFocus
                  required
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  className="w-full bg-crm-surface border border-crm-border rounded-xl px-3.5 py-2.5 text-sm text-crm-text focus:border-crm-primary focus:outline-none"
                  placeholder="Enter task title"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-crm-muted mb-1 uppercase tracking-wider">Task Category</label>
                  <select 
                    value={newTaskType}
                    onChange={(e) => setNewTaskType(e.target.value)}
                    className="w-full bg-crm-surface border border-crm-border rounded-xl px-3.5 py-2.5 text-sm text-crm-text focus:border-crm-primary focus:outline-none"
                  >
                    <option value="Task">Task</option>
                    <option value="Onboarding">Onboarding</option>
                    <option value="Review">Review</option>
                    <option value="Interview">Interview</option>
                    <option value="Payroll">Payroll</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-crm-muted mb-1 uppercase tracking-wider">Priority</label>
                  <select 
                    value={newTaskPriority}
                    onChange={(e) => setNewTaskPriority(e.target.value)}
                    className="w-full bg-crm-surface border border-crm-border rounded-xl px-3.5 py-2.5 text-sm text-crm-text focus:border-crm-primary focus:outline-none"
                  >
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-crm-muted mb-1 uppercase tracking-wider">Assign Executive</label>
                <select 
                  value={newTaskAssigneeId}
                  onChange={(e) => setNewTaskAssigneeId(e.target.value ? Number(e.target.value) : "")}
                  className="w-full bg-crm-surface border border-crm-border rounded-xl px-3.5 py-2.5 text-sm text-crm-text focus:border-crm-primary focus:outline-none"
                >
                  <option value="">-- Assign to Me / Unassigned --</option>
                  {employees.map(emp => (
                    <option key={emp.id} value={emp.id}>
                      {emp.fullName} {emp.designation ? `(${emp.designation})` : ""}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button 
                  type="button" 
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 border border-crm-border text-crm-text rounded-xl hover:bg-crm-surface text-sm font-semibold"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-5 py-2 bg-crm-primary text-white rounded-xl hover:bg-crm-primary/90 font-bold text-sm shadow-md"
                >
                  Save Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Task Modal */}
      {editingTask && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-crm-card border border-crm-border p-6 rounded-2xl w-full max-w-md shadow-2xl">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-bold text-crm-text">Edit HR Task</h2>
              <button onClick={() => setEditingTask(null)} className="text-crm-muted hover:text-crm-text">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleUpdateTask} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-crm-muted mb-1 uppercase tracking-wider">Task Title</label>
                <input 
                  type="text" 
                  required
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full bg-crm-surface border border-crm-border rounded-xl px-3.5 py-2.5 text-sm text-crm-text focus:border-crm-primary focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-crm-muted mb-1 uppercase tracking-wider">Status</label>
                  <select 
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as any)}
                    className="w-full bg-crm-surface border border-crm-border rounded-xl px-3.5 py-2.5 text-sm text-crm-text focus:border-crm-primary focus:outline-none"
                  >
                    <option value="PENDING">Pending</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="COMPLETED">Completed</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-crm-muted mb-1 uppercase tracking-wider">Priority</label>
                  <select 
                    value={editPriority}
                    onChange={(e) => setEditPriority(e.target.value as any)}
                    className="w-full bg-crm-surface border border-crm-border rounded-xl px-3.5 py-2.5 text-sm text-crm-text focus:border-crm-primary focus:outline-none"
                  >
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-crm-muted mb-1 uppercase tracking-wider">Category</label>
                <select 
                  value={editTaskType}
                  onChange={(e) => setEditTaskType(e.target.value)}
                  className="w-full bg-crm-surface border border-crm-border rounded-xl px-3.5 py-2.5 text-sm text-crm-text focus:border-crm-primary focus:outline-none"
                >
                  <option value="Task">Task</option>
                  <option value="Onboarding">Onboarding</option>
                  <option value="Review">Review</option>
                  <option value="Interview">Interview</option>
                  <option value="Payroll">Payroll</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-crm-muted mb-1 uppercase tracking-wider">Assignee</label>
                <select 
                  value={editAssigneeId}
                  onChange={(e) => setEditAssigneeId(e.target.value ? Number(e.target.value) : "")}
                  className="w-full bg-crm-surface border border-crm-border rounded-xl px-3.5 py-2.5 text-sm text-crm-text focus:border-crm-primary focus:outline-none"
                >
                  <option value="">-- Unassigned --</option>
                  {employees.map(emp => (
                    <option key={emp.id} value={emp.id}>
                      {emp.fullName} {emp.designation ? `(${emp.designation})` : ""}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button 
                  type="button" 
                  onClick={() => setEditingTask(null)}
                  className="px-4 py-2 border border-crm-border text-crm-text rounded-xl hover:bg-crm-surface text-sm font-semibold"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-5 py-2 bg-crm-primary text-white rounded-xl hover:bg-crm-primary/90 font-bold text-sm shadow-md"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
