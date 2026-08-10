export interface Attendance {
  id: string;
  userId: string;
  date: string; // YYYY-MM-DD
  checkInTime: string | null;
  checkOutTime: string | null;
  status: 'PRESENT' | 'ABSENT' | 'HALF_DAY' | 'LATE' | 'ON_LEAVE';
  workMode: 'OFFICE' | 'REMOTE' | 'HYBRID';
  workingHours: number;
  user?: {
    firstName: string;
    lastName: string;
  };
  lateMinutes?: number;
  remarks?: string;
}

export interface AttendanceSettings {
  id: string;
  officeStartTime: string;
  officeEndTime: string;
  workingHoursRequired: number;
  lateAfterTime: string;
  holidays: string[];
  workingSaturdays: string[];
  workingDays?: string[];
}

export interface AttendanceSummary {
  present: number;
  absent: number;
  late: number;
  onLeave: number;
  total: number;
}
