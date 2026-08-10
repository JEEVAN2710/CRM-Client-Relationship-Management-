package com.crm.backend.workqueue.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * DTO representing a work queue item.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class WorkQueueItemDto {

    private String id;
    private Long taskId;
    private String taskCode;
    private String title;
    private String category;
    private String customerName;
    private String priority;
    private String status;
    private String dueDate;
    private String assignedToName;
    private String itemType; // TASK or LEAD
}


