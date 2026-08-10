package com.crm.backend.reports.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserPerformanceDto {
    private Long userId;
    private String userName;
    private Long assignedLeads;
    private Long convertedLeads;
    private Long openDeals;
    private Long closedDeals;
    private BigDecimal revenueGenerated;
    private Long completedTasks;
}


