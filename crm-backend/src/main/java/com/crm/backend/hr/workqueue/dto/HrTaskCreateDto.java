package com.crm.backend.hr.workqueue.dto;

import com.crm.backend.hr.workqueue.enums.HrTaskPriority;
import lombok.Data;

@Data
public class HrTaskCreateDto {
    private String title;
    private String taskType;
    private HrTaskPriority priority;
    private Long assigneeId;
}
