package com.crm.backend.deal.dto;

import com.crm.backend.deal.entity.DealStage;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UpdateDealStageRequest {

    @NotNull(message = "Stage is required")
    private DealStage stage;
    
    private String lossReason;
}


