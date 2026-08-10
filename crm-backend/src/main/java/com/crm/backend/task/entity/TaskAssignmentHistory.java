package com.crm.backend.task.entity;

import com.crm.backend.auth.entity.User;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

/**
 * JPA Entity capturing task reassignments history audit trail.
 */
@Entity
@Table(
        name = "task_assignment_history",
        indexes = {
                @Index(name = "idx_history_task", columnList = "task_id"),
                @Index(name = "idx_history_assigned_to", columnList = "assigned_to_id")
        }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TaskAssignmentHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "task_id", nullable = false, referencedColumnName = "id")
    private Task task;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "assigned_by_id", nullable = false, referencedColumnName = "id")
    private User assignedBy;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "assigned_to_id", nullable = false, referencedColumnName = "id")
    private User assignedTo;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "previous_assignee_id", referencedColumnName = "id")
    private User previousAssignee;

    @Column(name = "assignment_reason", length = 500)
    private String assignmentReason;

    @Column(name = "assigned_at", nullable = false)
    private LocalDateTime assignedAt;
}


