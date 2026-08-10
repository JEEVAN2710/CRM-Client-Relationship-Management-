package com.crm.backend.project.issue.repository;

import com.crm.backend.project.issue.entity.ProjectIssue;
import com.crm.backend.project.issue.entity.enums.IssuePriority;
import com.crm.backend.project.issue.entity.enums.IssueStatus;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.util.StringUtils;

import jakarta.persistence.criteria.Predicate;
import java.util.ArrayList;
import java.util.List;

public class ProjectIssueSpecification {

    public static Specification<ProjectIssue> search(Long projectId, String title, String issueCode, IssueStatus status, IssuePriority priority) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            
            if (projectId != null) {
                predicates.add(cb.equal(root.get("projectId"), projectId));
            }
            if (StringUtils.hasText(title)) {
                predicates.add(cb.like(cb.lower(root.get("title")), "%" + title.toLowerCase() + "%"));
            }
            if (StringUtils.hasText(issueCode)) {
                predicates.add(cb.equal(root.get("issueCode"), issueCode));
            }
            if (status != null) {
                predicates.add(cb.equal(root.get("status"), status));
            }
            if (priority != null) {
                predicates.add(cb.equal(root.get("priority"), priority));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }
}
