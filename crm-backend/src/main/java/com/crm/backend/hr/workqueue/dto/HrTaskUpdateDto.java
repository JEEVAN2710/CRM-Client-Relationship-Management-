package com.crm.backend.hr.workqueue.dto;

import com.crm.backend.hr.workqueue.enums.HrTaskPriority;
import com.crm.backend.hr.workqueue.enums.HrTaskStatus;
import lombok.Data;

@Data
public class HrTaskUpdateDto {
    private String title;
    private String taskType;
    private HrTaskPriority priority;
    private HrTaskStatus status;
    private Long assigneeId;
}
