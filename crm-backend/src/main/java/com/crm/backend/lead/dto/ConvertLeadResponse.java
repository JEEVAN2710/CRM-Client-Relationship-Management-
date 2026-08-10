package com.crm.backend.lead.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ConvertLeadResponse {
    private Long leadId;
    private Long customerId;
    private Long contactId;
    private Long taskId;
}


