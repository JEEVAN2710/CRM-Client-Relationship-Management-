package com.crm.backend.project.issue.repository;

import com.crm.backend.project.issue.entity.ProjectIssue;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;

public interface ProjectIssueRepository extends JpaRepository<ProjectIssue, Long>, JpaSpecificationExecutor<ProjectIssue> {

    @Query(value = "SELECT nextval('issue_code_seq')", nativeQuery = true)
    Long getNextIssueSequenceValue();

}
