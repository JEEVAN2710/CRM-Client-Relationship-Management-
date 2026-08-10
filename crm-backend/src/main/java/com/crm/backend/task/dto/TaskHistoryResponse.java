package com.crm.backend.task.dto;

import lombok.*;

import java.time.LocalDateTime;

/**
 * Response DTO representing an entry in a Task's assignment history audit trail.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TaskHistoryResponse {

    private Long id;
    private Long taskId;
    private String taskCode;
    private Long assignedById;
    private String assignedByName;
    private Long assignedToId;
    private String assignedToName;
    private Long previousAssigneeId;
    private String previousAssigneeName;
    private String assignmentReason;
    private LocalDateTime assignedAt;
}


