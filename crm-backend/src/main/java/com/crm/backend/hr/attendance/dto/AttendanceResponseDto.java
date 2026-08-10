package com.crm.backend.hr.attendance.dto;

import com.crm.backend.hr.attendance.entity.AttendanceStatus;
import com.crm.backend.hr.attendance.entity.WorkMode;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
public class AttendanceResponseDto {
    private Long id;
    private Long employeeId;
    private String employeeName;
    private LocalDate attendanceDate;
    private LocalDateTime checkInTime;
    private LocalDateTime checkOutTime;
    private BigDecimal workingHours;
    private BigDecimal breakHours;
    private BigDecimal overtimeHours;
    private AttendanceStatus status;
    private WorkMode workMode;
    private Integer lateMinutes;
    private String remarks;
}
