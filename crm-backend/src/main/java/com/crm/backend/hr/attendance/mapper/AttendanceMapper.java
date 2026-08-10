package com.crm.backend.hr.attendance.mapper;

import com.crm.backend.hr.attendance.dto.AttendanceResponseDto;
import com.crm.backend.hr.attendance.entity.Attendance;
import com.crm.backend.hr.employee.entity.Employee;
import com.crm.backend.hr.employee.repository.EmployeeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class AttendanceMapper {
    
    private final EmployeeRepository employeeRepository;

    public AttendanceResponseDto toResponseDto(Attendance attendance) {
        if (attendance == null) {
            return null;
        }
        AttendanceResponseDto dto = new AttendanceResponseDto();
        dto.setId(attendance.getId());
        dto.setEmployeeId(attendance.getEmployeeId());
        
        employeeRepository.findByIdAndIsDeletedFalse(attendance.getEmployeeId())
            .ifPresent(employee -> dto.setEmployeeName(employee.getFirstName() + " " + employee.getLastName()));

        dto.setAttendanceDate(attendance.getAttendanceDate());
        dto.setCheckInTime(attendance.getCheckInTime());
        dto.setCheckOutTime(attendance.getCheckOutTime());
        dto.setWorkingHours(attendance.getWorkingHours());
        dto.setBreakHours(attendance.getBreakHours());
        dto.setOvertimeHours(attendance.getOvertimeHours());
        dto.setStatus(attendance.getStatus());
        dto.setWorkMode(attendance.getWorkMode());
        dto.setLateMinutes(attendance.getLateMinutes());
        dto.setRemarks(attendance.getRemarks());
        return dto;
    }
}
