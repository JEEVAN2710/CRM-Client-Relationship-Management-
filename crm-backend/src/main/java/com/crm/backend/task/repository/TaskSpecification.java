package com.crm.backend.task.repository;

import com.crm.backend.task.dto.TaskSearchCriteria;
import com.crm.backend.task.entity.Task;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.util.StringUtils;

import java.util.ArrayList;
import java.util.List;

/**
 * Specification builder for dynamic Task queries and search.
 */
public class TaskSpecification {

    /**
     * Builds a {@link Specification} for dynamic task searching.
     * Always excludes soft-deleted records (`isDeleted = false`).
     */
    public static Specification<Task> getSearchSpecification(TaskSearchCriteria criteria) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            // Always exclude soft-deleted tasks
            predicates.add(cb.equal(root.get("isDeleted"), false));

            if (criteria == null) {
                return cb.and(predicates.toArray(new Predicate[0]));
            }

            if (StringUtils.hasText(criteria.getTaskCode())) {
                predicates.add(cb.equal(cb.upper(root.get("taskCode")),
                        criteria.getTaskCode().toUpperCase().trim()));
            }

            if (StringUtils.hasText(criteria.getTitle())) {
                predicates.add(cb.like(cb.lower(root.get("title")),
                        "%" + criteria.getTitle().toLowerCase().trim() + "%"));
            }

            if (StringUtils.hasText(criteria.getCustomerName())) {
                predicates.add(cb.like(cb.lower(root.get("customer").get("companyName")),
                        "%" + criteria.getCustomerName().toLowerCase().trim() + "%"));
            }

            if (StringUtils.hasText(criteria.getCreatedBy())) {
                predicates.add(cb.equal(cb.lower(root.get("createdBy")),
                        criteria.getCreatedBy().toLowerCase().trim()));
            }

            if (criteria.getAssignedToId() != null) {
                predicates.add(cb.equal(root.get("assignedTo").get("id"), criteria.getAssignedToId()));
            }

            if (criteria.getCustomerId() != null) {
                predicates.add(cb.equal(root.get("customer").get("id"), criteria.getCustomerId()));
            }

            if (criteria.getStatus() != null) {
                predicates.add(cb.equal(root.get("status"), criteria.getStatus()));
            }

            if (criteria.getPriority() != null) {
                predicates.add(cb.equal(root.get("priority"), criteria.getPriority()));
            }

            if (criteria.getTaskType() != null) {
                predicates.add(cb.equal(root.get("taskType"), criteria.getTaskType()));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }
}


