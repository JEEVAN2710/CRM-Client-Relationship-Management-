package com.crm.backend.project.issue.entity;

import com.crm.backend.common.BaseEntity;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.SQLDelete;
import org.hibernate.annotations.Where;

@Entity
@Table(name = "project_issue_comments")
@Getter
@Setter
@SQLDelete(sql = "UPDATE project_issue_comments SET is_deleted = true WHERE id=?")
@Where(clause = "is_deleted = false")
public class ProjectIssueComment extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "issue_id", nullable = false)
    private Long issueId;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "comment_text", columnDefinition = "TEXT", nullable = false)
    private String commentText;

    @Column(name = "is_deleted")
    private Boolean isDeleted = false;
}
