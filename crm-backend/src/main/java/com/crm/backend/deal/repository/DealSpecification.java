package com.crm.backend.deal.repository;

import com.crm.backend.deal.entity.Deal;
import com.crm.backend.deal.entity.DealStage;
import com.crm.backend.deal.entity.DealStatus;
import jakarta.persistence.criteria.JoinType;
import org.springframework.data.jpa.domain.Specification;
import jakarta.persistence.criteria.Predicate;
import org.springframework.util.StringUtils;

import java.util.ArrayList;
import java.util.List;

public class DealSpecification {

    public static Specification<Deal> withFilters(
            String query,
            DealStage stage,
            DealStatus status,
            Long assignedTo,
            Long customerId) {
            
        return (root, cq, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            
            // Only active (not deleted)
            predicates.add(cb.isFalse(root.get("isDeleted")));

            if (StringUtils.hasText(query)) {
                String searchStr = "%" + query.toLowerCase() + "%";
                Predicate codeMatch = cb.like(cb.lower(root.get("dealCode")), searchStr);
                Predicate titleMatch = cb.like(cb.lower(root.get("title")), searchStr);
                Predicate descMatch = cb.like(cb.lower(root.get("description")), searchStr);
                
                // Join customer for company name search (LEFT JOIN to avoid missing customer issue)
                Predicate companyMatch = cb.like(cb.lower(root.join("customer", JoinType.LEFT).get("companyName")), searchStr);
                
                predicates.add(cb.or(codeMatch, titleMatch, descMatch, companyMatch));
            }

            if (stage != null) {
                predicates.add(cb.equal(root.get("stage"), stage));
            }

            if (status != null) {
                predicates.add(cb.equal(root.get("status"), status));
            }

            if (assignedTo != null) {
                predicates.add(cb.equal(root.join("assignedTo", JoinType.LEFT).get("id"), assignedTo));
            }

            if (customerId != null) {
                predicates.add(cb.equal(root.join("customer", JoinType.LEFT).get("id"), customerId));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }
}


