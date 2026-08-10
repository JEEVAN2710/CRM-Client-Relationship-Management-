import React, { useState } from 'react';
import { X } from 'lucide-react';
import { ConvertLeadData } from '../types';

interface ConvertLeadDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (data: ConvertLeadData) => void;
  leadName: string;
  isSubmitting?: boolean;
}

export const ConvertLeadDialog: React.FC<ConvertLeadDialogProps> = ({
  isOpen,
  onClose,
  onConfirm,
  leadName,
  isSubmitting = false
}) => {
  const [createTask, setCreateTask] = useState(false);
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDueDate, setTaskDueDate] = useState('');
  const [taskDescription, setTaskDescription] = useState('');

  const [createDeal, setCreateDeal] = useState(false);
  const [dealTitle, setDealTitle] = useState('');
  const [dealValue, setDealValue] = useState('');
  const [dealExpectedCloseDate, setDealExpectedCloseDate] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onConfirm({
      createInitialTask: createTask,
      taskTitle: createTask ? taskTitle : undefined,
      taskDueDate: createTask && taskDueDate ? `${taskDueDate}T00:00:00` : undefined,
      taskDescription: createTask ? taskDescription : undefined,
      createDeal,
      dealTitle: createDeal ? dealTitle : undefined,
      dealValue: createDeal && dealValue ? Number(dealValue) : undefined,
      dealExpectedCloseDate: createDeal && dealExpectedCloseDate ? dealExpectedCloseDate : undefined
    });
  };

  const labelCls = "block text-xs font-semibold text-crm-muted uppercase tracking-wider mb-1.5";
  const inputCls = "w-full bg-crm-surface border border-crm-border rounded-lg px-4 py-2.5 text-sm text-crm-text focus:outline-none focus:border-crm-primary transition-colors placeholder:text-crm-muted/50";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="crm-card w-full max-w-lg p-6 relative flex flex-col gap-4 border border-crm-border shadow-2xl overflow-y-auto max-h-[90vh]">
        <div className="flex items-center justify-between border-b border-crm-border pb-3">
          <h3 className="text-lg font-bold text-crm-text">Convert Lead</h3>
          <button onClick={onClose} className="text-crm-muted hover:text-crm-text p-1 rounded-lg transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="bg-crm-primary/10 border border-crm-primary/20 text-crm-primary px-4 py-3 rounded-lg text-sm">
          You are about to convert <strong>{leadName}</strong> into a Customer and a Primary Contact. This action cannot be undone.
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="createTaskCheckbox"
              checked={createTask}
              onChange={(e) => setCreateTask(e.target.checked)}
              className="w-4 h-4 rounded border-crm-border bg-crm-surface text-crm-primary focus:ring-crm-primary"
            />
            <label htmlFor="createTaskCheckbox" className="text-sm text-crm-text font-medium cursor-pointer">
              Create an initial follow-up task
            </label>
          </div>

          {createTask && (
            <div className="p-4 bg-crm-surface rounded-lg border border-crm-border space-y-4">
              <div>
                <label className={labelCls}>Task Title *</label>
                <input
                  type="text"
                  required
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  placeholder="e.g. Schedule kick-off meeting"
                  className={inputCls}
                />
              </div>

              <div>
                <label className={labelCls}>Due Date</label>
                <input
                  type="date"
                  min={new Date().toISOString().split('T')[0]}
                  value={taskDueDate}
                  onChange={(e) => setTaskDueDate(e.target.value)}
                  className={inputCls}
                />
              </div>

              <div>
                <label className={labelCls}>Task Description</label>
                <textarea maxLength={500}
                  rows={2}
                  value={taskDescription}
                  onChange={(e) => setTaskDescription(e.target.value)}
                  placeholder="Additional details..."
                  className={inputCls}
                />
              </div>
            </div>
          )}

          <div className="flex items-center gap-3 mt-4">
            <input
              type="checkbox"
              id="createDealCheckbox"
              checked={createDeal}
              onChange={(e) => setCreateDeal(e.target.checked)}
              className="w-4 h-4 rounded border-crm-border bg-crm-surface text-crm-primary focus:ring-crm-primary"
            />
            <label htmlFor="createDealCheckbox" className="text-sm text-crm-text font-medium cursor-pointer">
              Create a Deal for this Customer
            </label>
          </div>

          {createDeal && (
            <div className="p-4 bg-crm-surface rounded-lg border border-crm-border space-y-4">
              <div>
                <label className={labelCls}>Deal Title *</label>
                <input
                  type="text"
                  required={createDeal}
                  value={dealTitle}
                  onChange={(e) => setDealTitle(e.target.value)}
                  placeholder={`e.g. ${leadName} License Deal`}
                  className={inputCls}
                />
              </div>

              <div>
                <label className={labelCls}>Deal Value</label>
                <input
                  type="number"
                  min="0"
                  value={dealValue}
                  onChange={(e) => setDealValue(e.target.value)}
                  placeholder="0.00"
                  className={inputCls}
                />
              </div>

              <div>
                <label className={labelCls}>Expected Close Date</label>
                <input
                  type="date"
                  min={new Date().toISOString().split('T')[0]}
                  value={dealExpectedCloseDate}
                  onChange={(e) => setDealExpectedCloseDate(e.target.value)}
                  className={inputCls}
                />
              </div>
            </div>
          )}

          <div className="flex justify-end gap-3 pt-4 border-t border-crm-border">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 rounded-lg text-sm font-medium text-crm-muted hover:text-crm-text transition-colors border border-crm-border hover:bg-crm-surface"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 rounded-lg text-sm font-medium text-white bg-crm-primary hover:bg-crm-primary-hover transition-colors shadow-lg shadow-crm-primary/20 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? 'Converting...' : 'Convert Lead'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
