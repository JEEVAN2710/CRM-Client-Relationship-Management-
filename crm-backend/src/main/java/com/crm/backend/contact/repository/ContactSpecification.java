package com.crm.backend.contact.repository;

import com.crm.backend.contact.dto.ContactSearchCriteria;
import com.crm.backend.contact.entity.Contact;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.util.StringUtils;

import java.util.ArrayList;
import java.util.List;

/**
 * Specification builder for dynamic Contact filtering and search queries.
 * Excludes soft-deleted records (`isDeleted = false`).
 */
public class ContactSpecification {

    /**
     * Builds a JPA {@link Specification} based on provided search criteria.
     *
     * @param criteria search criteria payload
     * @return Specification instance
     */
    public static Specification<Contact> getSearchSpecification(ContactSearchCriteria criteria) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            // Always exclude soft deleted
            predicates.add(cb.equal(root.get("isDeleted"), false));

            if (criteria == null) {
                return cb.and(predicates.toArray(new Predicate[0]));
            }

            if (StringUtils.hasText(criteria.getContactCode())) {
                predicates.add(cb.equal(cb.upper(root.get("contactCode")),
                        criteria.getContactCode().toUpperCase().trim()));
            }

            if (StringUtils.hasText(criteria.getFirstName())) {
                predicates.add(cb.like(cb.lower(root.get("firstName")),
                        "%" + criteria.getFirstName().toLowerCase().trim() + "%"));
            }

            if (StringUtils.hasText(criteria.getLastName())) {
                predicates.add(cb.like(cb.lower(root.get("lastName")),
                        "%" + criteria.getLastName().toLowerCase().trim() + "%"));
            }

            if (StringUtils.hasText(criteria.getEmail())) {
                predicates.add(cb.like(cb.lower(root.get("email")),
                        "%" + criteria.getEmail().toLowerCase().trim() + "%"));
            }

            if (StringUtils.hasText(criteria.getPhone())) {
                predicates.add(cb.like(root.get("phone"),
                        "%" + criteria.getPhone().trim() + "%"));
            }

            if (StringUtils.hasText(criteria.getDesignation())) {
                predicates.add(cb.like(cb.lower(root.get("designation")),
                        "%" + criteria.getDesignation().toLowerCase().trim() + "%"));
            }

            if (StringUtils.hasText(criteria.getDepartment())) {
                predicates.add(cb.like(cb.lower(root.get("department")),
                        "%" + criteria.getDepartment().toLowerCase().trim() + "%"));
            }

            if (StringUtils.hasText(criteria.getCustomerName())) {
                predicates.add(cb.like(cb.lower(root.get("customer").get("companyName")),
                        "%" + criteria.getCustomerName().toLowerCase().trim() + "%"));
            }

            if (criteria.getCustomerId() != null) {
                predicates.add(cb.equal(root.get("customer").get("id"), criteria.getCustomerId()));
            }

            if (criteria.getStatus() != null) {
                predicates.add(cb.equal(root.get("status"), criteria.getStatus()));
            }

            if (criteria.getPreferredCommunication() != null) {
                predicates.add(cb.equal(root.get("preferredCommunication"), criteria.getPreferredCommunication()));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }
}


