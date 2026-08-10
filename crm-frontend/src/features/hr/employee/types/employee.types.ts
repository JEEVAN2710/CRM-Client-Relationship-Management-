export type EmploymentStatus = 'ACTIVE' | 'PROBATION' | 'NOTICE_PERIOD' | 'TERMINATED' | 'RESIGNED';
export type EmploymentType = 'FULL_TIME' | 'PART_TIME' | 'INTERN' | 'CONTRACT' | 'FREELANCER';

export interface Employee {
  id: number;
  employeeCode: string;
  userId: number;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  phone?: string;
  department: string;
  designation: string;
  role?: string;
  reportingManagerId?: number;
  reportingManagerName?: string;
  employmentType: EmploymentType;
  joiningDate: string;
  employmentStatus: EmploymentStatus;
  dateOfBirth?: string;
  gender?: string;
  bloodGroup?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  postalCode?: string;
  profilePhoto?: string;
  createdAt: string;
  updatedAt: string;
  createdBy?: string;
}

export interface EmployeeSummary {
  id: number;
  employeeCode: string;
  fullName: string;
  firstName: string;
  lastName: string;
  email: string;
  department: string;
  designation: string;
  role?: string;
  reportingManagerName?: string;
  employmentType: EmploymentType;
  employmentStatus: EmploymentStatus;
  joiningDate: string;
  profilePhoto?: string;
  createdAt: string;
}

export interface HrDashboardStats {
  totalEmployees: number;
  totalDepartments: number;
  newJoinersLast30Days: number;
  onProbation: number;
  onNoticePeriod: number;
  active: number;
  terminated: number;
  resigned: number;
  departmentDistribution: Record<string, number>;
  upcomingBirthdays: number;
  workAnniversaries: number;
  employeesOnLeaveToday: number;
  genderDistribution: Record<string, number>;
  employeeGrowth: Record<string, number>;
}

export interface EmployeeSearchRequest {
  keyword?: string;
  department?: string;
  designation?: string;
  reportingManagerId?: number;
  employmentStatus?: EmploymentStatus;
  employmentType?: EmploymentType;
  joiningDateFrom?: string;
  joiningDateTo?: string;
  page?: number;
  size?: number;
  sortBy?: string;
  sortDirection?: 'ASC' | 'DESC';
}
