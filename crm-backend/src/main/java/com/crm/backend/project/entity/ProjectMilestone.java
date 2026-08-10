package com.crm.backend.project.entity;

import com.crm.backend.common.BaseEntity;
import com.crm.backend.hr.employee.entity.Employee;
import com.crm.backend.project.entity.enums.MilestonePriority;
import com.crm.backend.project.entity.enums.MilestoneStatus;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "project_milestones")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProjectMilestone extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "project_id", nullable = false)
    private Project project;

    @Column(name = "milestone_code", unique = true, updatable = false, length = 20)
    private String milestoneCode;

    @Column(nullable = false, length = 255)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private MilestoneStatus status;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private MilestonePriority priority;

    @Column(name = "start_date")
    private LocalDate startDate;

    @Column(name = "planned_end_date")
    private LocalDate plannedEndDate;

    @Column(name = "actual_completion_date")
    private LocalDate actualCompletionDate;

    @Column(name = "completion_percentage")
    private Integer completionPercentage;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "owner_employee_id")
    private Employee owner;

    @Column(name = "estimated_hours")
    private BigDecimal estimatedHours;

    @Column(name = "actual_hours")
    private BigDecimal actualHours;

    @Column(name = "sequence_number")
    private Integer sequenceNumber;
}
