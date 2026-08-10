package com.crm.backend.customer.repository;

import com.crm.backend.customer.dto.CustomerSearchCriteria;
import com.crm.backend.customer.entity.Customer;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.util.StringUtils;

import java.util.ArrayList;
import java.util.List;

/**
 * Spring Data JPA Specification builder for dynamic filtering of Customer records.
 * Ensures soft-deleted records are always filtered out.
 */
public class CustomerSpecification {

    /**
     * Builds a {@link Specification} based on provided search criteria and excludes soft-deleted records.
     *
     * @param criteria optional filter criteria
     * @return Specification instance for JPA query execution
     */
    public static Specification<Customer> getSearchSpecification(CustomerSearchCriteria criteria) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            // Always exclude soft-deleted records
            predicates.add(cb.equal(root.get("isDeleted"), false));

            if (criteria == null) {
                return cb.and(predicates.toArray(new Predicate[0]));
            }

            if (StringUtils.hasText(criteria.getCompanyName())) {
                predicates.add(cb.like(cb.lower(root.get("companyName")),
                        "%" + criteria.getCompanyName().toLowerCase().trim() + "%"));
            }

            if (StringUtils.hasText(criteria.getCustomerCode())) {
                predicates.add(cb.equal(cb.upper(root.get("customerCode")),
                        criteria.getCustomerCode().toUpperCase().trim()));
            }

            if (StringUtils.hasText(criteria.getContactPerson())) {
                predicates.add(cb.like(cb.lower(root.get("contactPerson")),
                        "%" + criteria.getContactPerson().toLowerCase().trim() + "%"));
            }

            if (StringUtils.hasText(criteria.getEmail())) {
                predicates.add(cb.like(cb.lower(root.get("email")),
                        "%" + criteria.getEmail().toLowerCase().trim() + "%"));
            }

            if (StringUtils.hasText(criteria.getPhone())) {
                predicates.add(cb.like(root.get("phone"),
                        "%" + criteria.getPhone().trim() + "%"));
            }

            if (StringUtils.hasText(criteria.getIndustry())) {
                predicates.add(cb.like(cb.lower(root.get("industry")),
                        "%" + criteria.getIndustry().toLowerCase().trim() + "%"));
            }

            if (StringUtils.hasText(criteria.getCountry())) {
                predicates.add(cb.equal(cb.lower(root.get("country")),
                        criteria.getCountry().toLowerCase().trim()));
            }

            if (criteria.getStatus() != null) {
                predicates.add(cb.equal(root.get("status"), criteria.getStatus()));
            }

            if (criteria.getCustomerType() != null) {
                predicates.add(cb.equal(root.get("customerType"), criteria.getCustomerType()));
            }

            if (criteria.getAssignedUserId() != null) {
                predicates.add(cb.equal(root.get("assignedUser").get("id"), criteria.getAssignedUserId()));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }
}


