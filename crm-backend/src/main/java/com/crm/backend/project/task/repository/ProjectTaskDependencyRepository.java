package com.crm.backend.project.task.repository;

import com.crm.backend.project.task.entity.ProjectTaskDependency;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProjectTaskDependencyRepository extends JpaRepository<ProjectTaskDependency, Long> {
    List<ProjectTaskDependency> findByTaskId(Long taskId);
}
