package com.crm.backend.project.dto;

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
public class MilestoneResponseDto {
    private Long id;
    private String milestoneCode;
    private Long projectId;
    private String projectCode;
    private String projectName;
    private String title;
    private String description;
    private String status;
    private String statusLabel;
    private String priority;
    private String priorityLabel;
    private LocalDate startDate;
    private LocalDate plannedEndDate;
    private LocalDate actualCompletionDate;
    private Integer completionPercentage;
    private Long ownerEmployeeId;
    private String ownerName;
    private String ownerProfilePhoto;
    private String ownerDesignation;
    private BigDecimal estimatedHours;
    private BigDecimal actualHours;
    private Integer sequenceNumber;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private String createdBy;
}
