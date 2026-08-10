import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';
import { employeeService } from '../services/employeeService';
import { Country, State, City } from 'country-state-city';
import { Employee, EmployeeSummary } from '../types/employee.types';
import toast from 'react-hot-toast';

export const EditEmployeePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [employeeCode, setEmployeeCode] = useState('');
  const [managers, setManagers] = useState<EmployeeSummary[]>([]);

  const [selectedCountryCode, setSelectedCountryCode] = useState('');
  const [selectedStateCode, setSelectedStateCode] = useState('');

  const [formData, setFormData] = useState<Partial<Employee>>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    department: '',
    designation: '',
    employmentType: 'FULL_TIME',
    employmentStatus: 'ACTIVE',
    joiningDate: '',
    dateOfBirth: '',
    gender: '',
    bloodGroup: '',
    emergencyContactName: '',
    emergencyContactPhone: '',
    address: '',
    city: '',
    state: '',
    country: '',
    postalCode: '',
    profilePhoto: '',
    reportingManagerId: undefined,
  });

  useEffect(() => {
    const fetchEmployeeAndManagers = async () => {
      try {
        if (!id) return;
        const [res, mgrRes] = await Promise.all([
          employeeService.getEmployee(Number(id)),
          employeeService.searchEmployees({ size: 1000, page: 0, sortBy: 'firstName', sortDirection: 'ASC' })
        ]);
        const data = (res.data as any).data || res.data;
        const mgrData = (mgrRes.data as any).data || mgrRes.data;
        setManagers(mgrData.content || []);
        
        setEmployeeCode(data.employeeCode);
        setFormData({
          firstName: data.firstName,
          lastName: data.lastName,
          email: data.email,
          phone: data.phone || '',
          department: data.department,
          designation: data.designation,
          employmentType: data.employmentType,
          employmentStatus: data.employmentStatus,
          joiningDate: data.joiningDate ? data.joiningDate.split('T')[0] : '',
          dateOfBirth: data.dateOfBirth ? data.dateOfBirth.split('T')[0] : '',
          gender: data.gender || '',
          bloodGroup: data.bloodGroup || '',
          emergencyContactName: data.emergencyContactName || '',
          emergencyContactPhone: data.emergencyContactPhone || '',
          address: data.address || '',
          city: data.city || '',
          state: data.state || '',
          country: data.country || '',
          postalCode: data.postalCode || '',
          profilePhoto: data.profilePhoto || '',
          reportingManagerId: data.reportingManagerId,
        });

        if (data.country) {
          const cCode = Country.getAllCountries().find(c => c.name === data.country)?.isoCode || '';
          setSelectedCountryCode(cCode);
          if (cCode && data.state) {
            const sCode = State.getStatesOfCountry(cCode).find(s => s.name === data.state)?.isoCode || '';
            setSelectedStateCode(sCode);
          }
        }
      } catch (error) {
        toast.error('Failed to load employee details');
        navigate('/hr/employees');
      } finally {
        setLoading(false);
      }
    };
    fetchEmployeeAndManagers();
  }, [id, navigate]);

  const handleCountryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const isoCode = e.target.value;
    const countryName = Country.getCountryByCode(isoCode)?.name || '';
    setSelectedCountryCode(isoCode);
    setSelectedStateCode('');
    setFormData(prev => ({ ...prev, country: countryName, state: '', city: '' }));
  };

  const handleStateChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const isoCode = e.target.value;
    const stateName = State.getStateByCodeAndCountry(isoCode, selectedCountryCode)?.name || '';
    setSelectedStateCode(isoCode);
    setFormData(prev => ({ ...prev, state: stateName, city: '' }));
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'reportingManagerId' ? (value ? Number(value) : undefined) : value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      if (!id) return;
      await employeeService.updateEmployee(Number(id), formData);
      toast.success('Employee updated successfully!');
      navigate(`/hr/employees/${id}`);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to update employee');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-crm-primary"></div>
      </div>
    );
  }

  const labelCls = "block text-xs font-medium text-crm-muted mb-1";
  const inputCls = "w-full px-3 py-2 bg-crm-surface border border-crm-border rounded-lg text-crm-text text-sm focus:outline-none focus:border-crm-primary transition-colors";
  const sectionCls = "bg-crm-card border border-crm-border rounded-2xl p-6 space-y-4";
  const sectionTitleCls = "text-sm font-semibold text-crm-muted uppercase tracking-wider border-b border-crm-border pb-2 mb-4";

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-10">
      <div className="flex items-center gap-4">
        <button onClick={() => navigate(`/hr/employees/${id}`)} className="p-2 bg-crm-surface border border-crm-border rounded-lg text-crm-muted hover:text-crm-text transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-crm-text">Edit Employee</h1>
          <p className="text-crm-muted text-sm mt-1">Code: {employeeCode}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className={sectionCls}>
          <h3 className={sectionTitleCls}>Basic Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div><label className={labelCls}>First Name *</label><input type="text" name="firstName" required value={formData.firstName} maxLength={20} onChange={handleChange} className={inputCls} /></div>
            <div><label className={labelCls}>Last Name *</label><input type="text" name="lastName" required value={formData.lastName} maxLength={20} onChange={handleChange} className={inputCls} /></div>
            <div><label className={labelCls}>Email *</label><input type="email" maxLength={36} name="email" required value={formData.email} onChange={handleChange} className={inputCls} /></div>
            <div><label className={labelCls}>Phone</label><input type="text" name="phone" maxLength={10} pattern="\d{10}" title="Must be exactly 10 digits" value={formData.phone || ''} onChange={handleChange} className={inputCls} /></div>
          </div>
        </div>

        <div className={sectionCls}>
          <h3 className={sectionTitleCls}>Employment Details</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className={labelCls}>Department *</label>
              <select name="department" required value={formData.department} onChange={handleChange} className={inputCls}>
                <option value="">Select Department</option>
                <option value="Sales">Sales</option>
                <option value="Support">Support</option>
                <option value="HR">HR</option>
                <option value="Engineering">Engineering</option>
                <option value="Marketing">Marketing</option>
                <option value="Finance">Finance</option>
                <option value="Operations">Operations</option>
                <option value="Management">Management</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Designation *</label>
              <select name="designation" required value={formData.designation} onChange={handleChange} className={inputCls}>
                <option value="">Select Designation</option>
                <option value="Sales Representative">Sales Representative</option>
                <option value="Sales Manager">Sales Manager</option>
                <option value="Support Agent">Support Agent</option>
                <option value="Support Manager">Support Manager</option>
                <option value="HR Executive">HR Executive</option>
                <option value="HR Manager">HR Manager</option>
                <option value="Software Engineer">Software Engineer</option>
                <option value="Marketing Specialist">Marketing Specialist</option>
                <option value="Financial Analyst">Financial Analyst</option>
                <option value="Operations Manager">Operations Manager</option>
                <option value="CEO">CEO</option>
                <option value="CTO">CTO</option>
                <option value="Director">Director</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Employment Type *</label>
              <select name="employmentType" required value={formData.employmentType} onChange={handleChange} className={inputCls}>
                <option value="FULL_TIME">Full Time</option>
                <option value="PART_TIME">Part Time</option>
                <option value="INTERN">Intern</option>
                <option value="CONTRACT">Contract</option>
                <option value="FREELANCER">Freelancer</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Employment Status *</label>
              <select name="employmentStatus" required value={formData.employmentStatus} onChange={handleChange} className={inputCls}>
                <option value="ACTIVE">Active</option>
                <option value="PROBATION">Probation</option>
                <option value="NOTICE_PERIOD">Notice Period</option>
                <option value="TERMINATED">Terminated</option>
                <option value="RESIGNED">Resigned</option>
              </select>
            </div>
            <div><label className={labelCls}>Joining Date *</label><input type="date" name="joiningDate" required value={formData.joiningDate} onChange={handleChange} className={inputCls} /></div>
            <div>
              <label className={labelCls}>Reporting Manager</label>
              <select name="reportingManagerId" value={formData.reportingManagerId || ''} onChange={handleChange} className={inputCls}>
                <option value="">No Manager</option>
                {managers
                  .filter(m => m.id !== Number(id) && m.role && (m.role.includes('MANAGER') || m.role.includes('ADMIN')))
                  .map(m => (
                  <option key={m.id} value={m.id}>{m.fullName} ({m.employeeCode})</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className={sectionCls}>
          <h3 className={sectionTitleCls}>Personal Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div><label className={labelCls}>Date of Birth</label><input type="date" name="dateOfBirth" value={formData.dateOfBirth || ''} onChange={handleChange} className={inputCls} /></div>
            <div>
              <label className={labelCls}>Gender</label>
              <select name="gender" value={formData.gender || ''} onChange={handleChange} className={inputCls}>
                <option value="">Select Gender</option>
                <option value="MALE">Male</option>
                <option value="FEMALE">Female</option>
                <option value="OTHER">Other</option>
                <option value="PREFER_NOT_TO_SAY">Prefer not to say</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Blood Group</label>
              <select name="bloodGroup" value={formData.bloodGroup || ''} onChange={handleChange} className={inputCls}>
                <option value="">Select Blood Group</option>
                <option value="A+">A+</option><option value="A-">A-</option>
                <option value="B+">B+</option><option value="B-">B-</option>
                <option value="O+">O+</option><option value="O-">O-</option>
                <option value="AB+">AB+</option><option value="AB-">AB-</option>
              </select>
            </div>
          </div>
        </div>

        <div className={sectionCls}>
          <h3 className={sectionTitleCls}>Emergency Contact</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div><label className={labelCls}>Contact Name</label><input type="text" name="emergencyContactName" value={formData.emergencyContactName || ''} maxLength={20} onChange={handleChange} className={inputCls} /></div>
            <div><label className={labelCls}>Contact Phone</label><input type="text" name="emergencyContactPhone" value={formData.emergencyContactPhone || ''} maxLength={10} pattern="\d{10}" title="Must be exactly 10 digits" onChange={handleChange} className={inputCls} /></div>
          </div>
        </div>

        <div className={sectionCls}>
          <h3 className={sectionTitleCls}>Address</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2"><label className={labelCls}>Address</label><input type="text" name="address" value={formData.address || ''} onChange={handleChange} className={inputCls} /></div>
            
            <div>
              <label className={labelCls}>Country</label>
              <select name="country" value={selectedCountryCode} onChange={handleCountryChange} className={inputCls}>
                <option value="">Select Country</option>
                {Country.getAllCountries().map(c => (
                  <option key={c.isoCode} value={c.isoCode}>{c.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelCls}>State</label>
              <select name="state" value={selectedStateCode} onChange={handleStateChange} className={inputCls} disabled={!selectedCountryCode}>
                <option value="">Select State</option>
                {State.getStatesOfCountry(selectedCountryCode).map(s => (
                  <option key={s.isoCode} value={s.isoCode}>{s.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelCls}>City</label>
              <select name="city" value={formData.city || ''} onChange={handleChange} className={inputCls} disabled={!selectedStateCode}>
                <option value="">Select City</option>
                {City.getCitiesOfState(selectedCountryCode, selectedStateCode).map(c => (
                  <option key={c.name} value={c.name}>{c.name}</option>
                ))}
              </select>
            </div>

            <div><label className={labelCls}>Postal Code</label><input type="text" pattern="\d{6}" maxLength={6} title="Postal Code must be exactly 6 digits" name="postalCode" value={formData.postalCode || ''} onChange={handleChange} className={inputCls} /></div>
          </div>
        </div>

        <div className="flex justify-end gap-4">
          <button type="button" onClick={() => navigate(`/hr/employees/${id}`)} className="px-6 py-2.5 rounded-lg text-sm font-medium text-crm-muted hover:text-crm-text transition-colors border border-crm-border bg-crm-surface hover:bg-crm-card">
            Cancel
          </button>
          <button type="submit" disabled={isSubmitting} className="flex items-center gap-2 px-6 py-2.5 bg-crm-primary text-white rounded-lg hover:bg-crm-primary/90 transition-colors shadow-lg shadow-crm-primary/20 text-sm font-medium disabled:opacity-50">
            <Save className="w-4 h-4" />
            {isSubmitting ? 'Saving...' : 'Update Employee'}
          </button>
        </div>
      </form>
    </div>
  );
};
