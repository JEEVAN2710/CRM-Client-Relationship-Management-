import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Project, ProjectStatus, ProjectPriority, ProjectType, ProjectHealth } from '../types/project.types';
import { X } from 'lucide-react';
import { employeeService } from '../../hr/employee/services/employeeService';

interface ProjectFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: Partial<Project>) => void;
  initialData?: Project | null;
}

export const ProjectFormModal: React.FC<ProjectFormModalProps> = ({ isOpen, onClose, onSubmit, initialData }) => {
  const [managers, setManagers] = useState<{id: number, name: string}[]>([]);

  useEffect(() => {
    if (isOpen) {
      employeeService.searchEmployees({ size: 100 })
        .then(res => {
          // @ts-ignore
          const content = res.data?.data?.content || res.data?.content || [];
          setManagers(content.map((c: any) => ({
            id: c.id,
            name: `${c.firstName || ''} ${c.lastName || ''}`.trim() || c.employeeCode || `Employee ${c.id}`
          })));
        })
        .catch(console.error);
    }
  }, [isOpen]);

  const { register, handleSubmit, reset, watch, formState: { errors } } = useForm<Partial<Project>>({
    defaultValues: initialData || {
      status: ProjectStatus.PLANNING,
      priority: ProjectPriority.MEDIUM,
      type: ProjectType.INTERNAL,
      health: ProjectHealth.ON_TRACK,
      completionPercentage: 0
    }
  });

  const watchStartDate = watch('startDate');
  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    if (initialData) {
      reset(initialData);
    } else {
      reset({
        status: ProjectStatus.PLANNING,
        priority: ProjectPriority.MEDIUM,
        type: ProjectType.INTERNAL,
        health: ProjectHealth.ON_TRACK,
        completionPercentage: 0
      });
    }
  }, [initialData, reset, isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-crm-card border border-crm-border rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-crm-border">
          <h2 className="text-xl font-bold text-crm-text">
            {initialData ? 'Edit Project' : 'New Project'}
          </h2>
          <button onClick={onClose} className="text-crm-text/60 hover:text-crm-text transition-colors">
            <X size={24} />
          </button>
        </div>
        
        <form onSubmit={handleSubmit(onSubmit)} className="p-4 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-crm-text/80 mb-1">Project Name *</label>
              <input 
                {...register('projectName', { required: true })} 
                className="w-full p-2 bg-crm-surface border border-crm-border rounded-lg text-crm-text focus:ring-crm-primary focus:border-crm-primary transition-colors" 
                placeholder="Enter project name"
              />
              {errors.projectName && <span className="text-red-400 text-xs">Required</span>}
            </div>
            
            <div>
              <label className="block text-sm font-medium text-crm-text/80 mb-1">Client Name</label>
              <input 
                {...register('clientName')} 
                className="w-full p-2 bg-crm-surface border border-crm-border rounded-lg text-crm-text focus:ring-crm-primary focus:border-crm-primary transition-colors" 
                placeholder="Client name (optional)"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-crm-text/80 mb-1">Project Manager</label>
              <select 
                {...register('projectManagerId')} 
                className="w-full p-2 bg-crm-surface border border-crm-border rounded-lg text-crm-text focus:ring-crm-primary focus:border-crm-primary transition-colors"
              >
                <option value="">Select Manager...</option>
                {managers.map(m => (
                  <option key={m.id} value={m.id}>{m.name}</option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-crm-text/80 mb-1">Type</label>
              <select {...register('type')} className="w-full p-2 bg-crm-surface border border-crm-border rounded-lg text-crm-text focus:ring-crm-primary focus:border-crm-primary transition-colors">
                {Object.values(ProjectType).map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-crm-text/80 mb-1">Status</label>
              <select {...register('status')} className="w-full p-2 bg-crm-surface border border-crm-border rounded-lg text-crm-text focus:ring-crm-primary focus:border-crm-primary transition-colors">
                {Object.values(ProjectStatus).map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-crm-text/80 mb-1">Priority</label>
              <select {...register('priority')} className="w-full p-2 bg-crm-surface border border-crm-border rounded-lg text-crm-text focus:ring-crm-primary focus:border-crm-primary transition-colors">
                {Object.values(ProjectPriority).map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-crm-text/80 mb-1">Start Date</label>
                <input 
                  type="date" 
                  min={today}
                  {...register('startDate')} 
                  className="w-full p-2 bg-crm-surface border border-crm-border rounded-lg text-crm-text focus:ring-crm-primary focus:border-crm-primary transition-colors"
                />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-crm-text/80 mb-1">Planned End Date</label>
                <input 
                  type="date" 
                  min={watchStartDate ? new Date(watchStartDate).toISOString().split('T')[0] : today}
                  {...register('plannedEndDate')} 
                  className="w-full p-2 bg-crm-surface border border-crm-border rounded-lg text-crm-text focus:ring-crm-primary focus:border-crm-primary transition-colors"
                />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-crm-text/80 mb-1">Budget ($)</label>
              <input 
                type="number" 
                {...register('estimatedBudget', { valueAsNumber: true })} 
                className="w-full p-2 bg-crm-surface border border-crm-border rounded-lg text-crm-text focus:ring-crm-primary focus:border-crm-primary transition-colors"
              />
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-crm-text/80 mb-1">Description</label>
            <textarea 
              {...register('description')} 
              className="w-full p-2 bg-crm-surface border border-crm-border rounded-lg text-crm-text focus:ring-crm-primary focus:border-crm-primary transition-colors" 
              rows={3}
            />
          </div>
          
          <div className="flex justify-end space-x-3 pt-6 border-t border-crm-border">
            <button 
              type="button" 
              onClick={onClose}
              className="px-4 py-2 border border-crm-border rounded-lg text-crm-text hover:bg-white/5 transition-colors"
            >
              Cancel
            </button>
            <button 
              type="submit"
              className="px-4 py-2 bg-crm-primary text-white rounded-lg hover:bg-indigo-600 transition-colors shadow-lg shadow-indigo-500/20"
            >
              {initialData ? 'Update Project' : 'Create Project'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
