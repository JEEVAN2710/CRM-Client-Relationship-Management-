package com.crm.backend.project.issue.repository;

import com.crm.backend.project.issue.entity.ProjectIssueComment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ProjectIssueCommentRepository extends JpaRepository<ProjectIssueComment, Long> {
    List<ProjectIssueComment> findByIssueId(Long issueId);
}
