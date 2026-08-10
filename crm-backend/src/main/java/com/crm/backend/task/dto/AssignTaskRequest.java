package com.crm.backend.task.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.*;

/**
 * DTO payload for reassigning a Task to another CRM user.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AssignTaskRequest {

    @NotNull(message = "Assigned user ID is required")
    private Long assignedToId;

    @Size(max = 500, message = "Assignment reason must not exceed 500 characters")
    private String assignmentReason;
}


