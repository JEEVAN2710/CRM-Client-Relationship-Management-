package com.crm.backend.task.repository;

import com.crm.backend.task.entity.TaskAssignmentHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * Spring Data JPA Repository for {@link TaskAssignmentHistory} entities.
 */
@Repository
public interface TaskAssignmentHistoryRepository extends JpaRepository<TaskAssignmentHistory, Long> {

    /**
     * Retrieves all assignment history records for a task ordered by timestamp descending.
     */
    List<TaskAssignmentHistory> findByTaskIdOrderByAssignedAtDesc(Long taskId);
}


