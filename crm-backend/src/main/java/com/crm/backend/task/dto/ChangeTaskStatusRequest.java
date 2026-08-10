package com.crm.backend.task.dto;

import com.crm.backend.task.entity.TaskStatus;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;

/**
 * DTO payload for changing a Task status and optionally logging actual hours and remarks.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ChangeTaskStatusRequest {

    @NotNull(message = "Task status is required")
    private TaskStatus status;

    private String remarks;

    @Min(value = 0, message = "Actual hours cannot be negative")
    private Double actualHours;

    /** Required only when status == COMPLETED; enforced in service layer. */
    private String completionFeedback;
}


