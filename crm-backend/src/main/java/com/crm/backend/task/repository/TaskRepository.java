package com.crm.backend.task.repository;

import com.crm.backend.task.entity.Task;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.Optional;

/**
 * Spring Data JPA Repository for {@link Task} entities.
 */
@Repository
public interface TaskRepository extends JpaRepository<Task, Long>, JpaSpecificationExecutor<Task> {

    /**
     * Finds active task by ID.
     */
    Optional<Task> findByIdAndIsDeletedFalse(Long id);

    /**
     * Finds active tasks associated with a customer ID with pagination.
     */
    Page<Task> findByCustomerIdAndIsDeletedFalse(Long customerId, Pageable pageable);

    /**
     * Finds active tasks assigned to a specific user ID with pagination.
     */
    Page<Task> findByAssignedToIdAndIsDeletedFalse(Long userId, Pageable pageable);

    /**
     * Checks if a task code exists.
     */
    boolean existsByTaskCode(String taskCode);

    /**
     * Finds the maximum sequence number for task codes (TASK-XXXXXX).
     */
    @Query("SELECT MAX(CAST(SUBSTRING(t.taskCode, 6) AS long)) FROM Task t WHERE t.taskCode LIKE 'TASK-%'")
    Long findMaxTaskCodeSequence();
}


