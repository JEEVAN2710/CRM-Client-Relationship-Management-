package com.crm.backend.hr.attendance.dto;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalTime;

@Data
public class AttendanceSettingsDto {
    private Long id;
    private LocalTime officeStartTime;
    private LocalTime officeEndTime;
    private BigDecimal workingHoursRequired;
    private LocalTime lateAfterTime;
    private java.util.List<String> holidays;
    private java.util.List<String> workingSaturdays;
}
