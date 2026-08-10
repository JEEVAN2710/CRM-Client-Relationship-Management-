package com.crm.backend.reports.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ActivityAnalyticsDto {
    private List<ChartDataDto> mostActiveUsers;
    private List<ChartDataDto> mostUpdatedCustomers;
    private List<ChartDataDto> mostActiveDeals;
    private List<ChartDataDto> activitiesByDay;
}


