package com.crm.backend.project.repository;

import com.crm.backend.project.entity.Project;
import com.crm.backend.project.entity.enums.ProjectPriority;
import com.crm.backend.project.entity.enums.ProjectStatus;
import com.crm.backend.project.entity.enums.ProjectType;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.util.StringUtils;

import jakarta.persistence.criteria.Predicate;
import java.util.ArrayList;
import java.util.List;

public class ProjectSpecification {

    public static Specification<Project> getProjectsByCriteria(
            String status, String priority, String department, 
            String projectType, Long projectManagerId, String search) {
        
        return (root, query, criteriaBuilder) -> {
            List<Predicate> predicates = new ArrayList<>();

            if (StringUtils.hasText(status)) {
                try {
                    predicates.add(criteriaBuilder.equal(root.get("status"), ProjectStatus.valueOf(status)));
                } catch (IllegalArgumentException e) {
                    // Ignore
                }
            }
            if (StringUtils.hasText(priority)) {
                try {
                    predicates.add(criteriaBuilder.equal(root.get("priority"), ProjectPriority.valueOf(priority)));
                } catch (IllegalArgumentException e) {
                    // Ignore
                }
            }
            if (StringUtils.hasText(department)) {
                predicates.add(criteriaBuilder.equal(root.get("department"), department));
            }
            if (StringUtils.hasText(projectType)) {
                try {
                    predicates.add(criteriaBuilder.equal(root.get("projectType"), ProjectType.valueOf(projectType)));
                } catch (IllegalArgumentException e) {
                    // Ignore
                }
            }
            if (projectManagerId != null) {
                predicates.add(criteriaBuilder.equal(root.get("projectManager").get("id"), projectManagerId));
            }
            
            if (StringUtils.hasText(search)) {
                String searchPattern = "%" + search.toLowerCase() + "%";
                Predicate codePredicate = criteriaBuilder.like(criteriaBuilder.lower(root.get("projectCode")), searchPattern);
                Predicate namePredicate = criteriaBuilder.like(criteriaBuilder.lower(root.get("projectName")), searchPattern);
                Predicate clientPredicate = criteriaBuilder.like(criteriaBuilder.lower(root.get("clientName")), searchPattern);
                Predicate deptPredicate = criteriaBuilder.like(criteriaBuilder.lower(root.get("department")), searchPattern);
                
                predicates.add(criteriaBuilder.or(codePredicate, namePredicate, clientPredicate, deptPredicate));
            }

            return criteriaBuilder.and(predicates.toArray(new Predicate[0]));
        };
    }
}
