package com.crm.backend.user.repository;

import com.crm.backend.auth.entity.User;
import com.crm.backend.user.dto.UserSearchCriteria;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.util.StringUtils;

import java.util.ArrayList;
import java.util.List;

public class UserSpecification {

    private UserSpecification() {
        // Utility constructor
    }

    public static Specification<User> getSearchSpecification(UserSearchCriteria criteria) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            // Exclude soft-deleted users by default
            predicates.add(cb.equal(root.get("isDeleted"), false));

            if (criteria != null) {
                // Filter by name (firstName OR lastName)
                if (StringUtils.hasText(criteria.getName())) {
                    String namePattern = "%" + criteria.getName().trim().toLowerCase() + "%";
                    Predicate firstNameLike = cb.like(cb.lower(root.get("firstName")), namePattern);
                    Predicate lastNameLike = cb.like(cb.lower(root.get("lastName")), namePattern);
                    predicates.add(cb.or(firstNameLike, lastNameLike));
                }

                // Filter by email
                if (StringUtils.hasText(criteria.getEmail())) {
                    String emailPattern = "%" + criteria.getEmail().trim().toLowerCase() + "%";
                    predicates.add(cb.like(cb.lower(root.get("email")), emailPattern));
                }

                // Filter by role
                if (criteria.getRole() != null) {
                    predicates.add(cb.equal(root.get("role"), criteria.getRole()));
                }

                // Filter by status (enabled)
                if (criteria.getStatus() != null) {
                    predicates.add(cb.equal(root.get("enabled"), criteria.getStatus()));
                }
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }
}


