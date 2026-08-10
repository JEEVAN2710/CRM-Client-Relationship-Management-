package com.crm.backend.reports.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class LeadAnalyticsDto {
    private Long totalLeads;
    private Long newLeads;
    private Long qualifiedLeads;
    private Long convertedLeads;
    private Long lostLeads;
    private Double conversionRate;
}


