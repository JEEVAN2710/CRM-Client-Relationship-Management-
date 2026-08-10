package com.crm.backend.project.dto;

import com.crm.backend.project.entity.enums.MilestonePriority;
import com.crm.backend.project.entity.enums.MilestoneStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class MilestoneRequestDto {

    @NotBlank(message = "Title is required")
    private String title;

    private String description;

    @NotNull(message = "Status is required")
    private MilestoneStatus status;

    @NotNull(message = "Priority is required")
    private MilestonePriority priority;

    private LocalDate startDate;

    private LocalDate plannedEndDate;

    private Long ownerEmployeeId;

    private BigDecimal estimatedHours;

    private Integer sequenceNumber;
}
