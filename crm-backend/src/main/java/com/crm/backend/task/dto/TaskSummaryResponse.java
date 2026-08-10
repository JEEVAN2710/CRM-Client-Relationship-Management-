package com.crm.backend.task.dto;

import com.crm.backend.task.entity.TaskPriority;
import com.crm.backend.task.entity.TaskStatus;
import com.crm.backend.task.entity.TaskType;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * Lightweight response DTO for task lists and search results.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TaskSummaryResponse {

    private Long id;
    private String taskCode;
    private String title;
    private String description;
    private TaskType taskType;
    private TaskPriority priority;
    private TaskStatus status;
    private LocalDate startDate;
    private LocalDate dueDate;
    private Double estimatedHours;
    private Double actualHours;
    private String remarks;

    /** Summaries */
    private Long customerId;
    private String companyName;
    private Long assignedToId;
    private String assignedToName;

    private LocalDateTime createdAt;
}


