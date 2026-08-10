package com.crm.backend.project.task.entity;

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
