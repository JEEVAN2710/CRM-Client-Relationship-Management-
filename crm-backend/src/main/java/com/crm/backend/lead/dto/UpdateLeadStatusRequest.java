package com.crm.backend.lead.dto;

import com.crm.backend.lead.entity.LeadStatus;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UpdateLeadStatusRequest {
    @NotNull(message = "Status is required")
    private LeadStatus status;
}


