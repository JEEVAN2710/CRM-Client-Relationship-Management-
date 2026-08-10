import { api } from '../../../../services/api';
import { Employee, EmployeeSummary, HrDashboardStats, EmployeeSearchRequest, PageResponse } from '../types/employee.types';

export const employeeService = {
  getEmployee: (id: number) => api.get<Employee>(`/api/hr/employees/${id}`),
  getMyProfile: () => api.get<Employee>('/api/hr/employees/me'),
  searchEmployees: (request: EmployeeSearchRequest) => api.post<PageResponse<EmployeeSummary>>('/api/hr/employees/search', request),
  createEmployee: (data: Partial<Employee>) => api.post<Employee>('/api/hr/employees', data),
  updateEmployee: (id: number, data: Partial<Employee>) => api.put<Employee>(`/api/hr/employees/${id}`, data),
  deleteEmployee: (id: number) => api.delete(`/api/hr/employees/${id}`),
  getHrDashboardStats: () => api.get<HrDashboardStats>('/api/hr/dashboard'),
};
