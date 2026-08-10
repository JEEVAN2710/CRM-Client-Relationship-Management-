package com.crm.backend.task.dto;

import com.crm.backend.task.entity.TaskPriority;
import com.crm.backend.task.entity.TaskType;
import jakarta.validation.constraints.*;
import lombok.*;

import java.time.LocalDate;

/**
 * DTO payload for updating an existing Task.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UpdateTaskRequest {

    @NotBlank(message = "Task title is required")
    @Size(max = 150, message = "Task title must not exceed 150 characters")
    private String title;

    private String description;

    @NotNull(message = "Task type is required")
    private TaskType taskType;

    @NotNull(message = "Priority is required")
    private TaskPriority priority;

    @NotNull(message = "Start date is required")
    private LocalDate startDate;

    @NotNull(message = "Due date is required")
    private LocalDate dueDate;

    @Min(value = 0, message = "Estimated hours cannot be negative")
    private Double estimatedHours;

    @Min(value = 0, message = "Actual hours cannot be negative")
    private Double actualHours;

    private String remarks;
}


