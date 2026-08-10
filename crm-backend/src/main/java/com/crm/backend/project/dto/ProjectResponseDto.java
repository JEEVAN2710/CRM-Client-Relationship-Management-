package com.crm.backend.project.dto;

import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
public class ProjectResponseDto {
    private Long id;
    private String projectCode;
    private String projectName;
    private String clientName;
    private String department;
    private String priority;
    private String projectType;
    private String status;
    private Long projectManagerId;
    private LocalDate startDate;
    private LocalDate endDate;
    private BigDecimal budget;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
