package com.crm.backend.hr.workqueue.dto;

import com.crm.backend.hr.workqueue.enums.HrWorkItemStatus;
import com.crm.backend.hr.workqueue.enums.HrWorkItemType;
import com.crm.backend.task.entity.TaskPriority;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class HrWorkItemRequest {
    @NotBlank(message = "Title is required")
    private String title;

    @NotNull(message = "Type is required")
    private HrWorkItemType type;

    @NotNull(message = "Status is required")
    private HrWorkItemStatus status;

    @NotNull(message = "Priority is required")
    private TaskPriority priority;

    private String description;

    private Long assignedToId;
}
