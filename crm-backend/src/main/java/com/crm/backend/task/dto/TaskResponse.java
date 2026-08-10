package com.crm.backend.task.dto;

import com.crm.backend.task.entity.TaskPriority;
import com.crm.backend.task.entity.TaskStatus;
import com.crm.backend.task.entity.TaskType;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * Full detail response DTO for Task operations.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TaskResponse {

    private Long id;
    private String taskCode;
    private String title;
    private String description;
    private TaskType taskType;
    private TaskPriority priority;
    private TaskStatus status;
    private LocalDate startDate;
    private LocalDate dueDate;
    private LocalDateTime completedDate;
    private Double estimatedHours;
    private Double actualHours;
    private String remarks;

    private String completionFeedback;

    /** Customer summary */
    private Long customerId;
    private String customerCode;
    private String companyName;

    /** Assigned user summary */
    private Long assignedToId;
    private String assignedToName;
    private String assignedToEmail;

    private boolean deleted;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private String createdBy;
    private String updatedBy;
}


