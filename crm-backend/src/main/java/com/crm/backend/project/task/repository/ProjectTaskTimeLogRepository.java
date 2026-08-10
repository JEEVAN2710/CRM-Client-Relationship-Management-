package com.crm.backend.project.task.repository;

import com.crm.backend.project.task.entity.ProjectTaskTimeLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProjectTaskTimeLogRepository extends JpaRepository<ProjectTaskTimeLog, Long> {
    List<ProjectTaskTimeLog> findByTaskId(Long taskId);
}
