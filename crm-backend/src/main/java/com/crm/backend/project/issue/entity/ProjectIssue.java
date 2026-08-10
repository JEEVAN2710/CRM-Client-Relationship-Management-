package com.crm.backend.project.issue.entity;

import com.crm.backend.common.BaseEntity;
import com.crm.backend.project.issue.entity.enums.*;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.SQLDelete;
import org.hibernate.annotations.Where;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "project_issues")
@Getter
@Setter
@SQLDelete(sql = "UPDATE project_issues SET is_deleted = true WHERE id=?")
@Where(clause = "is_deleted = false")
public class ProjectIssue extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "issue_code", unique = true, nullable = false, updatable = false)
    private String issueCode;

    @Column(name = "project_id", nullable = false)
    private Long projectId;

    @Column(name = "sprint_id")
    private Long sprintId;

    @Column(name = "task_id")
    private Long taskId;

    @Column(name = "milestone_id")
    private Long milestoneId;

    @Column(name = "reporter_id")
    private Long reporterId;

    @Column(name = "assignee_id")
    private Long assigneeId;

    @Column(nullable = false)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(name = "issue_type")
    private IssueType issueType;

    @Enumerated(EnumType.STRING)
    @Column(name = "priority")
    private IssuePriority priority;

    @Enumerated(EnumType.STRING)
    @Column(name = "severity")
    private IssueSeverity severity;

    @Enumerated(EnumType.STRING)
    @Column(name = "status")
    private IssueStatus status;

    private String environment;
    private String browser;
    @Column(name = "operating_system")
    private String operatingSystem;

    @Column(name = "steps_to_reproduce", columnDefinition = "TEXT")
    private String stepsToReproduce;

    @Column(name = "expected_result", columnDefinition = "TEXT")
    private String expectedResult;

    @Column(name = "actual_result", columnDefinition = "TEXT")
    private String actualResult;

    @Column(name = "affected_version")
    private String affectedVersion;

    @Column(name = "fixed_version")
    private String fixedVersion;

    @Column(name = "story_points")
    private Integer storyPoints;

    @Column(name = "due_date")
    private LocalDate dueDate;

    @Column(name = "resolved_at")
    private LocalDateTime resolvedAt;

    @Column(name = "is_deleted")
    private Boolean isDeleted = false;

    @PrePersist
    public void generateIssueCode() {
        if (this.issueCode == null) {
            String prefix = (this.issueType != null && this.issueType == IssueType.BUG) ? "BUG-" : "FEAT-";
            long rand = (long) (Math.random() * 1000000L);
            this.issueCode = prefix + String.format("%06d", rand);
        }
    }
}
