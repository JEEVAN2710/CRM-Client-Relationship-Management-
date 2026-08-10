import os

base_dir = r"c:\Users\Jeevan Patil\office projects\CRM\crm-system\crm-backend\src\main\java\com\crm\backend\project\task"

directories = [
    "entity",
    "entity/enums",
    "dto",
    "repository",
    "service",
    "controller"
]

for d in directories:
    os.makedirs(os.path.join(base_dir, d), exist_ok=True)

enums = {
    "TaskType.java": """package com.crm.backend.project.task.entity.enums;

public enum TaskType {
    EPIC, STORY, TASK, BUG, IMPROVEMENT, RESEARCH, DOCUMENTATION, TESTING, DEPLOYMENT
}""",
    "ProjectTaskStatus.java": """package com.crm.backend.project.task.entity.enums;

public enum ProjectTaskStatus {
    BACKLOG, TODO, IN_PROGRESS, BLOCKED, REVIEW, TESTING, DONE, CANCELLED
}""",
    "ProjectTaskPriority.java": """package com.crm.backend.project.task.entity.enums;

public enum ProjectTaskPriority {
    LOW, MEDIUM, HIGH, CRITICAL
}""",
    "DependencyType.java": """package com.crm.backend.project.task.entity.enums;

public enum DependencyType {
    BLOCKS, BLOCKED_BY, RELATED, DUPLICATE, PARENT, CHILD
}"""
}

for filename, content in enums.items():
    with open(os.path.join(base_dir, "entity/enums", filename), "w") as f:
        f.write(content)

entities = {
    "ProjectTask.java": """package com.crm.backend.project.task.entity;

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

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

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
""",
    "ProjectTaskDependency.java": """package com.crm.backend.project.task.entity;

import com.crm.backend.project.task.entity.enums.DependencyType;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import java.time.LocalDateTime;

@Entity
@Table(name = "project_task_dependencies")
@Getter
@Setter
public class ProjectTaskDependency {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "task_id", nullable = false)
    private ProjectTask task;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "depends_on_task_id", nullable = false)
    private ProjectTask dependsOnTask;

    @Enumerated(EnumType.STRING)
    @Column(length = 50)
    private DependencyType dependencyType;

    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}
""",
    "ProjectTaskComment.java": """package com.crm.backend.project.task.entity;

import com.crm.backend.auth.entity.User;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import java.time.LocalDateTime;

@Entity
@Table(name = "project_task_comments")
@Getter
@Setter
public class ProjectTaskComment {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "task_id", nullable = false)
    private ProjectTask task;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(nullable = false, length = 2000)
    private String content;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
""",
    "ProjectTaskChecklist.java": """package com.crm.backend.project.task.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "project_task_checklists")
@Getter
@Setter
public class ProjectTaskChecklist {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "task_id", nullable = false)
    private ProjectTask task;

    @Column(nullable = false, length = 255)
    private String title;

    @Column(columnDefinition = "boolean default false")
    private Boolean isCompleted = false;

    private Integer sequenceNumber;
}
""",
    "ProjectTaskTimeLog.java": """package com.crm.backend.project.task.entity;

import com.crm.backend.auth.entity.User;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "project_task_time_logs")
@Getter
@Setter
public class ProjectTaskTimeLog {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "task_id", nullable = false)
    private ProjectTask task;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private BigDecimal manualHours;
    
    @Column(length = 1000)
    private String description;

    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}
"""
}

for filename, content in entities.items():
    with open(os.path.join(base_dir, "entity", filename), "w") as f:
        f.write(content)

print("Generated Enums and Entities")
