package com.crm.backend.hr.workqueue.entity;

import com.crm.backend.common.BaseEntity;
import com.crm.backend.hr.employee.entity.Employee;
import com.crm.backend.hr.workqueue.enums.HrTaskPriority;
import com.crm.backend.hr.workqueue.enums.HrTaskStatus;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "hr_tasks")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class HrTask extends BaseEntity {

    @Column(name = "title", nullable = false, length = 150)
    private String title;

    @Column(name = "task_type", length = 50)
    private String taskType;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    private HrTaskStatus status = HrTaskStatus.PENDING;

    @Enumerated(EnumType.STRING)
    @Column(name = "priority", nullable = false)
    private HrTaskPriority priority = HrTaskPriority.MEDIUM;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "assignee_id")
    @com.fasterxml.jackson.annotation.JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private Employee assignee;
}
