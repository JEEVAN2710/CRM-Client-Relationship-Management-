package com.crm.backend.hr.workqueue.entity;

import com.crm.backend.auth.entity.User;
import com.crm.backend.hr.workqueue.enums.HrWorkItemStatus;
import com.crm.backend.hr.workqueue.enums.HrWorkItemType;
import com.crm.backend.task.entity.TaskPriority;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "hr_work_queue")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class HrWorkItem {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private HrWorkItemType type;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private HrWorkItemStatus status;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TaskPriority priority;

    @Column(columnDefinition = "TEXT")
    private String description;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "assigned_to_id")
    private User assignedTo;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
}
