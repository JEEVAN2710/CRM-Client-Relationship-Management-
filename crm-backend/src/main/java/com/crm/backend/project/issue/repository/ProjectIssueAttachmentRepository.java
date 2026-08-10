package com.crm.backend.project.issue.repository;

import com.crm.backend.project.issue.entity.ProjectIssueAttachment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ProjectIssueAttachmentRepository extends JpaRepository<ProjectIssueAttachment, Long> {
    List<ProjectIssueAttachment> findByIssueId(Long issueId);
}
