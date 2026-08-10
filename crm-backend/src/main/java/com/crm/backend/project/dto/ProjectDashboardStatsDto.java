package com.crm.backend.project.dto;

import lombok.Builder;
import lombok.Data;
import java.math.BigDecimal;

@Data
@Builder
public class ProjectDashboardStatsDto {
    private long totalProjects;
    private long activeProjects;
    private long completedProjects;
    private long delayedProjects;
    private long atRiskProjects;
    private BigDecimal totalBudget;
    private BigDecimal budgetUtilization;
}
