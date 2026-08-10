package com.crm.backend.project.entity;

import com.crm.backend.auth.entity.User;
import com.crm.backend.common.BaseEntity;
import com.crm.backend.project.entity.enums.*;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "projects")
@Getter
@Setter
public class Project extends BaseEntity {

    @Column(unique = true, length = 50)
    private String projectCode;

    @Column(nullable = false, length = 255)
    private String projectName;

    @Column(length = 1000)
    private String projectDescription;

    @Column(length = 255)
    private String clientName;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "project_manager_id")
    private User projectManager;

    @Column(length = 100)
    private String department;

    @Enumerated(EnumType.STRING)
    @Column(length = 50)
    private ProjectType projectType;

    @Enumerated(EnumType.STRING)
    @Column(length = 50)
    private ProjectPriority priority;

    @Enumerated(EnumType.STRING)
    @Column(length = 50)
    private ProjectStatus status;

    private LocalDate startDate;
    private LocalDate plannedEndDate;
    private LocalDate actualEndDate;

    private BigDecimal estimatedBudget;
    private BigDecimal actualBudget;

    private Integer completionPercentage;

    @Enumerated(EnumType.STRING)
    @Column(length = 50)
    private ProjectHealth projectHealth;

    @Column(length = 500)
    private String technologyStack;

    @Column(length = 500)
    private String repositoryUrl;

    @Column(length = 500)
    private String documentationUrl;
}
