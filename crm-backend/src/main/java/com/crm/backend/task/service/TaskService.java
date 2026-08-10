package com.crm.backend.task.service;

import com.crm.backend.common.PageResponse;
import com.crm.backend.task.dto.*;
import org.springframework.data.domain.Pageable;

import java.util.List;

/**
 * Service interface for Task Management operations.
 */
public interface TaskService {

    /**
     * Creates a new Task and logs an initial assignment history record.
     */
    TaskResponse createTask(CreateTaskRequest request);

    /**
     * Updates an existing Task's details.
     */
    TaskResponse updateTask(Long id, UpdateTaskRequest request);

    /**
     * Soft deletes a Task by ID.
     */
    void deleteTask(Long id);

    /**
     * Reassigns a Task to another user and logs an assignment history entry.
     */
    TaskResponse assignTask(Long id, AssignTaskRequest request);

    /**
     * Changes a Task's status (with completion/cancellation rule checks).
     */
    TaskResponse changeTaskStatus(Long id, ChangeTaskStatusRequest request);

    /**
     * Retrieves Task details by ID with role-based access check.
     */
    TaskResponse getTask(Long id);

    /**
     * Retrieves a paginated list of active Tasks based on caller role.
     */
    PageResponse<TaskSummaryResponse> getAllTasks(Pageable pageable);

    /**
     * Retrieves tasks assigned to team members under a Manager (or all for Admin).
     */
    PageResponse<TaskSummaryResponse> getTeamTasks(Pageable pageable);

    /**
     * Retrieves tasks for a specific Customer ID.
     */
    PageResponse<TaskSummaryResponse> getTasksByCustomer(Long customerId, Pageable pageable);

    /**
     * Retrieves tasks assigned to a specific User ID.
     */
    PageResponse<TaskSummaryResponse> getTasksByAssignedUser(Long userId, Pageable pageable);

    /**
     * Retrieves tasks assigned to the current authenticated user.
     */
    PageResponse<TaskSummaryResponse> getMyTasks(Pageable pageable);

    /**
     * Searches tasks dynamically based on criteria filters.
     */
    PageResponse<TaskSummaryResponse> searchTasks(TaskSearchCriteria criteria, Pageable pageable);

    /**
     * Retrieves full assignment history for a Task.
     */
    List<TaskHistoryResponse> getAssignmentHistory(Long taskId);
}


