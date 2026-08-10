package com.crm.backend.project.dto;

import com.crm.backend.project.entity.enums.ProjectRole;
import jakarta.validation.constraints.*;
import lombok.Data;

import java.time.LocalDate;

@Data
public class TeamMemberRequestDto {

    @NotNull(message = "Employee ID is required")
    private Long employeeId;

    @NotNull(message = "Project role is required")
    private ProjectRole projectRole;

    @NotNull(message = "Allocation percentage is required")
    @Min(value = 1, message = "Allocation must be at least 1%")
    @Max(value = 100, message = "Allocation cannot exceed 100%")
    private Integer allocationPercentage;

    @NotNull(message = "Joined date is required")
    private LocalDate joinedDate;
}
