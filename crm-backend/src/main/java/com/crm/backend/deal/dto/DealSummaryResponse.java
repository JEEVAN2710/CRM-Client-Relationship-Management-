package com.crm.backend.deal.dto;

import com.crm.backend.deal.entity.DealStage;
import com.crm.backend.deal.entity.DealStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DealSummaryResponse {

    private Long id;
    private String dealCode;
    private String title;
    private String customerName;
    private BigDecimal value;
    private Integer probability;
    private BigDecimal expectedRevenue;
    private DealStage stage;
    private LocalDate closeDate;
    private String assignedToName;
    private DealStatus status;
    private LocalDateTime createdAt;
}


