package com.crm.backend.project.task.repository;

import com.crm.backend.project.task.entity.ProjectTask;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProjectTaskRepository extends JpaRepository<ProjectTask, Long> {
    List<ProjectTask> findByProjectIdAndIsDeletedFalse(Long projectId);
    
    @Query("SELECT COUNT(t) FROM ProjectTask t WHERE t.tenantId = :tenantId")
    long countByTenantId(Long tenantId);
}
