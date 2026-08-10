package com.crm.backend.project.task.entity;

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
