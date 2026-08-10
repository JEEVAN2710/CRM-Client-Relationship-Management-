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
public class DealResponse {

    private Long id;
    private String dealCode;
    private String title;
    private String description;
    
    private Long customerId;
    private String customerName;
    
    private Long contactId;
    private String contactName;
    
    private BigDecimal value;
    private Integer probability;
    private BigDecimal expectedRevenue;
    
    private DealStage stage;
    private LocalDate closeDate;
    private LocalDate actualCloseDate;
    
    private Long assignedToId;
    private String assignedToName;
    
    private DealStatus status;
    private String lossReason;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}


