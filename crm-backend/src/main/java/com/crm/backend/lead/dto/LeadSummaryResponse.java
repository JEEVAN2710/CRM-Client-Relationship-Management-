package com.crm.backend.lead.dto;

import com.crm.backend.lead.entity.LeadRating;
import com.crm.backend.lead.entity.LeadSource;
import com.crm.backend.lead.entity.LeadStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class LeadSummaryResponse {
    private Long id;
    private String leadCode;
    private String companyName;
    private String firstName;
    private String lastName;
    private String email;
    private String phone;
    
    private LeadStatus status;
    private LeadRating rating;
    private LeadSource leadSource;
    private BigDecimal estimatedValue;
    
    private Long assignedToId;
    private String assignedToName;
    
    private boolean converted;
    private Long convertedCustomerId;
    private LocalDateTime createdAt;
}


