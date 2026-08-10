package com.crm.backend.hr.employee.repository;

import com.crm.backend.hr.employee.dto.EmployeeSearchRequest;
import com.crm.backend.hr.employee.entity.Employee;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.util.StringUtils;

import java.util.ArrayList;
import java.util.List;

public class EmployeeSpecification {

    public static Specification<Employee> build(EmployeeSearchRequest request) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            predicates.add(cb.isFalse(root.get("isDeleted")));

            if (StringUtils.hasText(request.getKeyword())) {
                String pattern = "%" + request.getKeyword().toLowerCase() + "%";
                Predicate firstNameMatch = cb.like(cb.lower(root.get("firstName")), pattern);
                Predicate lastNameMatch = cb.like(cb.lower(root.get("lastName")), pattern);
                Predicate codeMatch = cb.like(cb.lower(root.get("employeeCode")), pattern);
                predicates.add(cb.or(firstNameMatch, lastNameMatch, codeMatch));
            }

            if (StringUtils.hasText(request.getEmployeeCode())) {
                predicates.add(cb.equal(root.get("employeeCode"), request.getEmployeeCode()));
            }

            if (StringUtils.hasText(request.getDepartment())) {
                predicates.add(cb.equal(root.get("department"), request.getDepartment()));
            }

            if (StringUtils.hasText(request.getDesignation())) {
                String pattern = "%" + request.getDesignation().toLowerCase() + "%";
                predicates.add(cb.like(cb.lower(root.get("designation")), pattern));
            }

            if (request.getReportingManagerId() != null) {
                predicates.add(cb.equal(root.get("reportingManagerId"), request.getReportingManagerId()));
            }

            if (request.getEmploymentStatus() != null) {
                predicates.add(cb.equal(root.get("employmentStatus"), request.getEmploymentStatus()));
            }

            if (request.getEmploymentType() != null) {
                predicates.add(cb.equal(root.get("employmentType"), request.getEmploymentType()));
            }

            if (request.getJoiningDateFrom() != null && request.getJoiningDateTo() != null) {
                predicates.add(cb.between(root.get("joiningDate"), request.getJoiningDateFrom(), request.getJoiningDateTo()));
            } else if (request.getJoiningDateFrom() != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("joiningDate"), request.getJoiningDateFrom()));
            } else if (request.getJoiningDateTo() != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("joiningDate"), request.getJoiningDateTo()));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }
}
