package com.crm.backend.reports.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CustomerAnalyticsDto {
    private Long totalCustomers;
    private Long activeCustomers;
    private Long inactiveCustomers;
    private Long newCustomersThisMonth;
}


