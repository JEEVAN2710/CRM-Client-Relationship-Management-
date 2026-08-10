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
public class SalesOverviewDto {
    private BigDecimal totalRevenue;
    private BigDecimal pipelineValue;
    private BigDecimal expectedRevenue;
    private Long openDeals;
    private Long wonDeals;
    private Long lostDeals;
    private BigDecimal lostRevenue;
    private BigDecimal averageDealSize;
    private Double winRate;
}


