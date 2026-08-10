package com.crm.backend.hr.workqueue.dto;

import com.crm.backend.hr.workqueue.enums.HrTaskPriority;
import com.crm.backend.hr.workqueue.enums.HrTaskStatus;
import lombok.Data;

@Data
public class HrTaskDto {
    private Long id;
    private String title;
    private String taskType;
    private HrTaskStatus status;
    private HrTaskPriority priority;
    private Long assigneeId;
    private String assigneeName;
}
