package com.crm.backend.lead.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ConvertLeadRequest {

    private boolean createInitialTask;
    private String taskTitle;
    private LocalDateTime taskDueDate;
    private Long taskAssignedToId;
    private String taskDescription;

    private boolean createDeal;
    private String dealTitle;
    private java.math.BigDecimal dealValue;
    private java.time.LocalDate dealExpectedCloseDate;
}


