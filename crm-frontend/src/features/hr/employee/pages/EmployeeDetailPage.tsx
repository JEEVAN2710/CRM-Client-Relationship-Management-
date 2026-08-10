import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Edit, Trash2, Mail, Phone, MapPin } from 'lucide-react';
import { employeeService } from '../services/employeeService';
import { Employee } from '../types/employee.types';
import { EmployeeStatusBadge } from '../components/EmployeeStatusBadge';
import { ActivityTimeline } from '../../../activity/components/ActivityTimeline';
import { EmployeeProjectsTab } from '../components/EmployeeProjectsTab';
import { useAuth } from '../../../auth/context/AuthContext';
import toast from 'react-hot-toast';

export const EmployeeDetailPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('OVERVIEW');

  useEffect(() => {
    const fetchEmployee = async () => {
      try {
        if (!id) return;
        const res = await employeeService.getEmployee(Number(id));
        const responseData = (res.data as any).data || res.data;
        setEmployee(responseData);
      } catch (error) {
        toast.error('Failed to load employee details');
        navigate('/hr/employees');
      } finally {
        setLoading(false);
      }
    };
    fetchEmployee();
  }, [id, navigate]);

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this employee?')) {
      try {
        await employeeService.deleteEmployee(Number(id));
        toast.success('Employee deleted successfully');
        navigate('/hr/employees');
      } catch (error) {
        toast.error('Failed to delete employee');
      }
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-crm-primary"></div>
      </div>
    );
  }

  if (!employee) return null;

  const tabs = [
    { id: 'OVERVIEW', label: 'Overview' },
    { id: 'PERSONAL', label: 'Personal Information' },
    { id: 'EMPLOYMENT', label: 'Employment Info' },
    { id: 'EMERGENCY', label: 'Emergency Contact' },
    { id: 'PROJECTS', label: 'Projects' },
    { id: 'TIMELINE', label: 'Activity Timeline' },
    { id: 'DOCUMENTS', label: 'Documents' },
    { id: 'ATTENDANCE', label: 'Attendance' },
    { id: 'LEAVE', label: 'Leave' },
    { id: 'ASSETS', label: 'Assets' },
  ];

  return (
    <div className="space-y-6 pb-10">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/hr/employees')} className="p-2 bg-crm-surface border border-crm-border rounded-lg text-crm-muted hover:text-crm-text transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-4">
            {employee.profilePhoto ? (
              <img src={employee.profilePhoto} alt={employee.fullName} className="w-14 h-14 rounded-full object-cover" />
            ) : (
              <div className="w-14 h-14 rounded-full bg-crm-primary/10 text-crm-primary flex items-center justify-center font-bold text-xl">
                {employee.firstName.charAt(0)}{employee.lastName.charAt(0)}
              </div>
            )}
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-bold text-crm-text">{employee.fullName}</h1>
                <EmployeeStatusBadge status={employee.employmentStatus} />
              </div>
              <p className="text-crm-muted text-sm mt-1">{employee.designation} • {employee.employeeCode}</p>
            </div>
          </div>
        </div>
        
        {/* Actions */}
        <div className="flex-shrink-0">
          <div className="flex gap-3">
            {!(currentUser?.role === 'HR_MANAGER' && (employee.role === 'ADMIN' || employee.role === 'ROLE_ADMIN')) && (
              <>
                <button
                  onClick={() => navigate(`/hr/employees/${employee.id}/edit`)}
                  className="flex items-center gap-2 px-4 py-2 bg-crm-surface text-white border border-crm-border rounded-lg hover:bg-crm-primary/20 hover:border-crm-primary/50 transition-colors text-sm font-medium"
                >
                  <Edit className="w-4 h-4" />
                  Edit
                </button>
                <button
                  onClick={handleDelete}
                  className="flex items-center gap-2 px-4 py-2 bg-crm-surface text-crm-danger border border-crm-danger/30 rounded-lg hover:bg-crm-danger/10 hover:border-crm-danger/50 transition-colors text-sm font-medium"
                >
                  <Trash2 className="w-4 h-4" />
                  Delete
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-crm-border overflow-x-auto custom-scrollbar">
        <nav className="flex gap-6 min-w-max px-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`py-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === tab.id
                  ? 'border-crm-primary text-crm-primary'
                  : 'border-transparent text-crm-muted hover:text-crm-text hover:border-crm-border'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Content */}
      <div className="crm-card p-6 min-h-[400px]">
        {activeTab === 'OVERVIEW' && (
          <div className="space-y-8">
            <div className="flex flex-wrap gap-4">
              <div className="bg-crm-surface border border-crm-border px-4 py-3 rounded-xl min-w-[200px]">
                <p className="text-xs text-crm-muted font-medium mb-1">Department</p>
                <p className="text-sm text-crm-text font-semibold">{employee.department}</p>
              </div>
              <div className="bg-crm-surface border border-crm-border px-4 py-3 rounded-xl min-w-[200px]">
                <p className="text-xs text-crm-muted font-medium mb-1">Employment Type</p>
                <p className="text-sm text-crm-text font-semibold">{employee.employmentType.replace('_', ' ')}</p>
              </div>
              <div className="bg-crm-surface border border-crm-border px-4 py-3 rounded-xl min-w-[200px]">
                <p className="text-xs text-crm-muted font-medium mb-1">Joining Date</p>
                <p className="text-sm text-crm-text font-semibold">{new Date(employee.joiningDate).toLocaleDateString()}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-y-6 gap-x-12">
              <div>
                <p className="text-xs text-crm-muted font-medium mb-1">Email</p>
                <div className="flex items-center gap-2 text-crm-text text-sm">
                  <Mail className="w-4 h-4 text-crm-muted" /> {employee.email}
                </div>
              </div>
              <div>
                <p className="text-xs text-crm-muted font-medium mb-1">Phone</p>
                <div className="flex items-center gap-2 text-crm-text text-sm">
                  <Phone className="w-4 h-4 text-crm-muted" /> {employee.phone || '-'}
                </div>
              </div>
              <div className="md:col-span-2">
                <p className="text-xs text-crm-muted font-medium mb-1">Address</p>
                <div className="flex items-start gap-2 text-crm-text text-sm">
                  <MapPin className="w-4 h-4 text-crm-muted mt-0.5" /> 
                  <span>
                    {employee.address || ''}<br/>
                    {[employee.city, employee.state, employee.country, employee.postalCode].filter(Boolean).join(', ')}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'PERSONAL' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-y-6 gap-x-12">
            <div><p className="text-xs text-crm-muted font-medium mb-1">Date of Birth</p><p className="text-sm text-crm-text">{employee.dateOfBirth ? new Date(employee.dateOfBirth).toLocaleDateString() : '-'}</p></div>
            <div><p className="text-xs text-crm-muted font-medium mb-1">Gender</p><p className="text-sm text-crm-text">{employee.gender || '-'}</p></div>
            <div><p className="text-xs text-crm-muted font-medium mb-1">Blood Group</p><p className="text-sm text-crm-text">{employee.bloodGroup || '-'}</p></div>
            <div className="md:col-span-2"><p className="text-xs text-crm-muted font-medium mb-1">Address Info</p><p className="text-sm text-crm-text">{employee.address}, {employee.city}, {employee.state}, {employee.country} - {employee.postalCode}</p></div>
          </div>
        )}

        {activeTab === 'EMPLOYMENT' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-y-6 gap-x-12">
            <div><p className="text-xs text-crm-muted font-medium mb-1">Employee Code</p><p className="text-sm text-crm-text">{employee.employeeCode}</p></div>
            <div><p className="text-xs text-crm-muted font-medium mb-1">Designation</p><p className="text-sm text-crm-text">{employee.designation}</p></div>
            <div><p className="text-xs text-crm-muted font-medium mb-1">Department</p><p className="text-sm text-crm-text">{employee.department}</p></div>
            <div><p className="text-xs text-crm-muted font-medium mb-1">Reporting Manager</p><p className="text-sm text-crm-text">{employee.reportingManagerName || '-'}</p></div>
            <div><p className="text-xs text-crm-muted font-medium mb-1">Employment Type</p><p className="text-sm text-crm-text">{employee.employmentType.replace('_', ' ')}</p></div>
            <div><p className="text-xs text-crm-muted font-medium mb-1">Status</p><p className="text-sm text-crm-text">{employee.employmentStatus.replace('_', ' ')}</p></div>
            <div><p className="text-xs text-crm-muted font-medium mb-1">Joining Date</p><p className="text-sm text-crm-text">{new Date(employee.joiningDate).toLocaleDateString()}</p></div>
          </div>
        )}

        {activeTab === 'EMERGENCY' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-y-6 gap-x-12">
            <div><p className="text-xs text-crm-muted font-medium mb-1">Contact Name</p><p className="text-sm text-crm-text">{employee.emergencyContactName || '-'}</p></div>
            <div><p className="text-xs text-crm-muted font-medium mb-1">Contact Phone</p><p className="text-sm text-crm-text">{employee.emergencyContactPhone || '-'}</p></div>
          </div>
        )}

        {activeTab === 'PROJECTS' && (
          <EmployeeProjectsTab employeeId={employee.id} />
        )}

        {activeTab === 'TIMELINE' && (
          <ActivityTimeline entityType="EMPLOYEE" entityId={employee.id} />
        )}

        {['DOCUMENTS', 'ATTENDANCE', 'LEAVE', 'ASSETS'].includes(activeTab) && (
          <div className="flex flex-col items-center justify-center py-20 text-crm-muted">
            <p className="text-lg font-medium">Coming Soon</p>
            <p className="text-sm mt-2">This feature is currently under development.</p>
          </div>
        )}
      </div>
    </div>
  );
};
