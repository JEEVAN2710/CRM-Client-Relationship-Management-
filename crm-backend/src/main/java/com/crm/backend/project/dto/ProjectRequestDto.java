package com.crm.backend.project.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class ProjectRequestDto {
    @NotBlank(message = "Project name is required")
    private String projectName;

    @NotBlank(message = "Client name is required")
    private String clientName;

    private String department;
    
    @NotNull(message = "Priority is required")
    private String priority;

    @NotNull(message = "Project type is required")
    private String projectType;

    @NotNull(message = "Status is required")
    private String status;

    private Long projectManagerId;

    private LocalDate startDate;
    private LocalDate endDate;
    private BigDecimal budget;
}
