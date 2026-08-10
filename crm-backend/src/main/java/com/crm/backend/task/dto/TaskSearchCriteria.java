package com.crm.backend.task.dto;

import com.crm.backend.task.entity.TaskPriority;
import com.crm.backend.task.entity.TaskStatus;
import com.crm.backend.task.entity.TaskType;
import lombok.*;

/**
 * Filter and search criteria DTO for Task queries.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TaskSearchCriteria {

    private String taskCode;
    private String title;
    private String customerName;
    private Long assignedToId;
    private Long customerId;
    private String createdBy;
    private TaskStatus status;
    private TaskPriority priority;
    private TaskType taskType;
}


