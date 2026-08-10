package com.crm.backend.project.task.repository;

import com.crm.backend.project.task.entity.ProjectTaskChecklist;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProjectTaskChecklistRepository extends JpaRepository<ProjectTaskChecklist, Long> {
    List<ProjectTaskChecklist> findByTaskIdOrderBySequenceNumberAsc(Long taskId);
}
