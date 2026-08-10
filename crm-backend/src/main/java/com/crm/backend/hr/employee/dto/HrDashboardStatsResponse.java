package com.crm.backend.hr.employee.dto;

import lombok.Builder;
import lombok.Data;
import java.util.Map;

@Data
@Builder
public class HrDashboardStatsResponse {
    private long totalEmployees;
    private long totalDepartments;
    private long newJoinersLast30Days;
    private long onProbation;
    private long onNoticePeriod;
    private long active;
    private long terminated;
    private long resigned;
    private Map<String, Long> departmentDistribution;
    
    // New metrics
    private long upcomingBirthdays;
    private long workAnniversaries;
    private long employeesOnLeaveToday;
    private Map<String, Long> genderDistribution;
    private Map<String, Long> employeeGrowth;
}
