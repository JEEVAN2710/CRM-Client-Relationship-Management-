package com.crm.backend.project.task.dto;

import com.crm.backend.project.task.entity.enums.*;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class ProjectTaskDto {
    private Long id;
    private String taskCode;
    private Long projectId;
    private Long milestoneId;
    private Long parentTaskId;
    private String title;
    private String description;
    private Long assignedToId;
    private ProjectTaskPriority priority;
    private ProjectTaskStatus status;
    private TaskType taskType;
    private Integer storyPoints;
    private BigDecimal estimatedHours;
    private BigDecimal actualHours;
    private LocalDate startDate;
    private LocalDate dueDate;
    private Integer completionPercentage;
}
