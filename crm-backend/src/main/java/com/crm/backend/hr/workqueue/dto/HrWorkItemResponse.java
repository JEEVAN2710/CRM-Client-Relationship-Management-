package com.crm.backend.hr.workqueue.dto;

import com.crm.backend.hr.workqueue.enums.HrWorkItemStatus;
import com.crm.backend.hr.workqueue.enums.HrWorkItemType;
import com.crm.backend.task.entity.TaskPriority;
import lombok.Builder;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@Builder
public class HrWorkItemResponse {
    private Long id;
    private String title;
    private HrWorkItemType type;
    private HrWorkItemStatus status;
    private TaskPriority priority;
    private String description;
    private Long assignedToId;
    private String assignedToName;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
