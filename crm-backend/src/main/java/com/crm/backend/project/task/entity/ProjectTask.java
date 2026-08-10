package com.crm.backend.project.task.entity;

import com.crm.backend.auth.entity.User;
import com.crm.backend.common.BaseEntity;
import com.crm.backend.project.entity.Project;
import com.crm.backend.project.entity.ProjectMilestone;
import com.crm.backend.project.task.entity.enums.*;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "project_tasks")
@Getter
@Setter
public class ProjectTask extends BaseEntity {

    @Column(unique = true, length = 50)
    private String taskCode;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "project_id", nullable = false)
    private Project project;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "milestone_id")
    private ProjectMilestone milestone;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "parent_task_id")
    private ProjectTask parentTask;

    @Column(nullable = false, length = 255)
    private String title;

    @Column(length = 2000)
    private String description;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "assigned_to")
    private User assignedTo;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "assigned_by")
    private User assignedBy;

    @Enumerated(EnumType.STRING)
    @Column(length = 50)
    private ProjectTaskPriority priority;

    @Enumerated(EnumType.STRING)
    @Column(length = 50)
    private ProjectTaskStatus status;

    @Enumerated(EnumType.STRING)
    @Column(length = 50)
    private TaskType taskType;

    private Integer storyPoints;
    private BigDecimal estimatedHours;
    private BigDecimal actualHours;
    private LocalDate startDate;
    private LocalDate dueDate;
    private LocalDateTime completedDate;
    
    @Column(columnDefinition = "integer default 0")
    private Integer completionPercentage = 0;
    
    private Integer sequenceNumber;
    private Long tenantId;
}
