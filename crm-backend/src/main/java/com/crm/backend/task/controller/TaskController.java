package com.crm.backend.task.controller;

import com.crm.backend.common.ApiResponse;
import com.crm.backend.common.PageResponse;
import com.crm.backend.task.dto.*;
import com.crm.backend.task.entity.TaskPriority;
import com.crm.backend.task.entity.TaskStatus;
import com.crm.backend.task.entity.TaskType;
import com.crm.backend.task.service.TaskService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Controller exposing RESTful APIs for Task Management.
 * Governed by Role-Based Access Control (RBAC):
 * - ADMIN & MANAGER: Full access including task creation, assignment, closure, deletion, team tasks.
 * - SALES & SUPPORT: View assigned tasks, update task status, log actual hours & remarks. Reassignment denied.
 */
@RestController
@RequestMapping("/api/tasks")
@RequiredArgsConstructor
@Tag(name = "Task Management", description = "Endpoints for managing CRM tasks, assignment history, search, and status tracking")
public class TaskController {

    private final TaskService taskService;

    /**
     * Creates a new task and logs an initial assignment history record.
     * Accessible by: ADMIN, MANAGER
     */
    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'CRM_MANAGER', 'HR_MANAGER')")
    @Operation(summary = "Create task", description = "Creates a new task with auto-generated task code TASK-000001 (Admin and Manager only).")
    public ResponseEntity<ApiResponse<TaskResponse>> createTask(@Valid @RequestBody CreateTaskRequest request) {
        TaskResponse response = taskService.createTask(request);
        return new ResponseEntity<>(
                ApiResponse.success("Task created successfully", response),
                HttpStatus.CREATED
        );
    }

    /**
     * Updates details of an existing task.
     * Accessible by: ADMIN, MANAGER, SALES, SUPPORT
     */
    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'CRM_MANAGER', 'HR_MANAGER', 'SALES', 'SUPPORT')")
    @Operation(summary = "Update task", description = "Updates details of an existing task by ID.")
    public ResponseEntity<ApiResponse<TaskResponse>> updateTask(
            @PathVariable Long id,
            @Valid @RequestBody UpdateTaskRequest request) {

        TaskResponse response = taskService.updateTask(id, request);
        return ResponseEntity.ok(ApiResponse.success("Task updated successfully", response));
    }

    /**
     * Soft deletes a task record by ID.
     * Accessible by: ADMIN, MANAGER
     */
    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'CRM_MANAGER')")
    @Operation(summary = "Soft delete task", description = "Soft deletes a task record by ID (Admin and Manager only).")
    public ResponseEntity<ApiResponse<Void>> deleteTask(@PathVariable Long id) {
        taskService.deleteTask(id);
        return ResponseEntity.ok(ApiResponse.success("Task deleted successfully", null));
    }

    /**
     * Retrieves a paginated list of tasks scoped to the caller's role.
     * Accessible by: ADMIN, MANAGER, SALES, SUPPORT
     */
    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'CRM_MANAGER', 'HR_MANAGER', 'HR_EXECUTIVE', 'SALES', 'SUPPORT')")
    @Operation(summary = "Get all tasks", description = "Retrieves a paginated list of active tasks scoped to caller role.")
    public ResponseEntity<ApiResponse<PageResponse<TaskSummaryResponse>>> getAllTasks(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt") String sort,
            @RequestParam(defaultValue = "desc") String direction) {

        Sort.Direction sortDirection = direction.equalsIgnoreCase(Sort.Direction.ASC.name()) ?
                Sort.Direction.ASC : Sort.Direction.DESC;
        Pageable pageable = PageRequest.of(page, size, Sort.by(sortDirection, resolveSortProperty(sort)));

        PageResponse<TaskSummaryResponse> response = taskService.getAllTasks(pageable);
        return ResponseEntity.ok(ApiResponse.success("Tasks retrieved successfully", response));
    }

    /**
     * Retrieves tasks assigned to team members under a Manager or Admin.
     * Accessible by: ADMIN, MANAGER
     */
    @GetMapping("/team")
    @PreAuthorize("hasAnyRole('ADMIN', 'CRM_MANAGER')")
    @Operation(summary = "Get team tasks", description = "Retrieves paginated tasks assigned to team members (Manager and Admin only).")
    public ResponseEntity<ApiResponse<PageResponse<TaskSummaryResponse>>> getTeamTasks(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt") String sort,
            @RequestParam(defaultValue = "desc") String direction) {

        Sort.Direction sortDirection = direction.equalsIgnoreCase(Sort.Direction.ASC.name()) ?
                Sort.Direction.ASC : Sort.Direction.DESC;
        Pageable pageable = PageRequest.of(page, size, Sort.by(sortDirection, resolveSortProperty(sort)));

        PageResponse<TaskSummaryResponse> response = taskService.getTeamTasks(pageable);
        return ResponseEntity.ok(ApiResponse.success("Team tasks retrieved successfully", response));
    }

    /**
     * Retrieves task details by ID.
     * Accessible by: ADMIN, MANAGER, SALES, SUPPORT
     */
    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'CRM_MANAGER', 'HR_MANAGER', 'HR_EXECUTIVE', 'SALES', 'SUPPORT')")
    @Operation(summary = "Get task by ID", description = "Fetches complete task details by ID.")
    public ResponseEntity<ApiResponse<TaskResponse>> getTaskById(@PathVariable Long id) {
        TaskResponse response = taskService.getTask(id);
        return ResponseEntity.ok(ApiResponse.success("Task retrieved successfully", response));
    }

    /**
     * Retrieves tasks assigned to the currently authenticated user.
     * Accessible by: ADMIN, MANAGER, SALES, SUPPORT
     */
    @GetMapping("/my")
    @PreAuthorize("hasAnyRole('ADMIN', 'CRM_MANAGER', 'HR_MANAGER', 'HR_EXECUTIVE', 'SALES', 'SUPPORT')")
    @Operation(summary = "Get my assigned tasks", description = "Retrieves a paginated list of tasks assigned to the current user.")
    public ResponseEntity<ApiResponse<PageResponse<TaskSummaryResponse>>> getMyTasks(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "dueDate") String sort,
            @RequestParam(defaultValue = "asc") String direction) {

        Sort.Direction sortDirection = direction.equalsIgnoreCase(Sort.Direction.ASC.name()) ?
                Sort.Direction.ASC : Sort.Direction.DESC;
        Pageable pageable = PageRequest.of(page, size, Sort.by(sortDirection, resolveSortProperty(sort)));

        PageResponse<TaskSummaryResponse> response = taskService.getMyTasks(pageable);
        return ResponseEntity.ok(ApiResponse.success("My tasks retrieved successfully", response));
    }

    /**
     * Retrieves tasks associated with a specific customer.
     * Accessible by: ADMIN, MANAGER, SALES, SUPPORT
     */
    @GetMapping("/customer/{customerId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'CRM_MANAGER', 'SALES', 'SUPPORT')")
    @Operation(summary = "Get tasks by customer", description = "Fetches paginated list of tasks for a customer ID.")
    public ResponseEntity<ApiResponse<PageResponse<TaskSummaryResponse>>> getTasksByCustomer(
            @PathVariable Long customerId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt") String sort,
            @RequestParam(defaultValue = "desc") String direction) {

        Sort.Direction sortDirection = direction.equalsIgnoreCase(Sort.Direction.ASC.name()) ?
                Sort.Direction.ASC : Sort.Direction.DESC;
        Pageable pageable = PageRequest.of(page, size, Sort.by(sortDirection, resolveSortProperty(sort)));

        PageResponse<TaskSummaryResponse> response = taskService.getTasksByCustomer(customerId, pageable);
        return ResponseEntity.ok(ApiResponse.success("Customer tasks retrieved successfully", response));
    }

    /**
     * Retrieves tasks assigned to a specific user.
     * Accessible by: ADMIN, MANAGER, SALES, SUPPORT
     */
    @GetMapping("/user/{userId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'CRM_MANAGER', 'SALES', 'SUPPORT')")
    @Operation(summary = "Get tasks by user", description = "Fetches paginated list of tasks assigned to a specific user ID.")
    public ResponseEntity<ApiResponse<PageResponse<TaskSummaryResponse>>> getTasksByUser(
            @PathVariable Long userId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt") String sort,
            @RequestParam(defaultValue = "desc") String direction) {

        Sort.Direction sortDirection = direction.equalsIgnoreCase(Sort.Direction.ASC.name()) ?
                Sort.Direction.ASC : Sort.Direction.DESC;
        Pageable pageable = PageRequest.of(page, size, Sort.by(sortDirection, resolveSortProperty(sort)));

        PageResponse<TaskSummaryResponse> response = taskService.getTasksByAssignedUser(userId, pageable);
        return ResponseEntity.ok(ApiResponse.success("User tasks retrieved successfully", response));
    }

    /**
     * Reassigns a task to another user and inserts an assignment history entry.
     * Accessible by: ADMIN, MANAGER (SALES & SUPPORT denied)
     */
    @PatchMapping("/{id}/assign")
    @PreAuthorize("hasAnyRole('ADMIN', 'CRM_MANAGER')")
    @Operation(summary = "Reassign task", description = "Reassigns a task to another user and records assignment history (Admin and Manager only).")
    public ResponseEntity<ApiResponse<TaskResponse>> assignTask(
            @PathVariable Long id,
            @Valid @RequestBody AssignTaskRequest request) {

        TaskResponse response = taskService.assignTask(id, request);
        return ResponseEntity.ok(ApiResponse.success("Task reassigned successfully", response));
    }

    /**
     * Updates status of a task.
     * Accessible by: ADMIN, MANAGER, SALES, SUPPORT
     */
    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('ADMIN', 'CRM_MANAGER', 'HR_MANAGER', 'HR_EXECUTIVE', 'SALES', 'SUPPORT')")
    @Operation(summary = "Change task status", description = "Updates task status and records completion timestamp when COMPLETED.")
    public ResponseEntity<ApiResponse<TaskResponse>> changeTaskStatus(
            @PathVariable Long id,
            @Valid @RequestBody ChangeTaskStatusRequest request) {

        TaskResponse response = taskService.changeTaskStatus(id, request);
        return ResponseEntity.ok(ApiResponse.success("Task status updated successfully", response));
    }

    /**
     * Retrieves full assignment history for a task.
     * Accessible by: ADMIN, MANAGER, SALES, SUPPORT
     */
    @GetMapping("/history/{taskId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'CRM_MANAGER', 'HR_MANAGER', 'HR_EXECUTIVE', 'SALES', 'SUPPORT')")
    @Operation(summary = "Get task assignment history", description = "Fetches the full assignment history audit trail for a task.")
    public ResponseEntity<ApiResponse<List<TaskHistoryResponse>>> getAssignmentHistory(@PathVariable Long taskId) {
        List<TaskHistoryResponse> response = taskService.getAssignmentHistory(taskId);
        return ResponseEntity.ok(ApiResponse.success("Task assignment history retrieved successfully", response));
    }

    /**
     * Dynamically searches tasks based on criteria filters and pagination.
     * Accessible by: ADMIN, MANAGER, SALES, SUPPORT
     */
    @GetMapping("/search")
    @PreAuthorize("hasAnyRole('ADMIN', 'CRM_MANAGER', 'HR_MANAGER', 'HR_EXECUTIVE', 'SALES', 'SUPPORT')")
    @Operation(summary = "Search tasks", description = "Dynamically searches tasks by code, title, customer name, assigned user, status, priority, task type.")
    public ResponseEntity<ApiResponse<PageResponse<TaskSummaryResponse>>> searchTasks(
            @RequestParam(required = false) String taskCode,
            @RequestParam(required = false) String title,
            @RequestParam(required = false) String customerName,
            @RequestParam(required = false) Long assignedToId,
            @RequestParam(required = false) Long customerId,
            @RequestParam(required = false) String createdBy,
            @RequestParam(required = false) TaskStatus status,
            @RequestParam(required = false) TaskPriority priority,
            @RequestParam(required = false) TaskType taskType,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt") String sort,
            @RequestParam(defaultValue = "desc") String direction) {

        TaskSearchCriteria criteria = TaskSearchCriteria.builder()
                .taskCode(taskCode)
                .title(title)
                .customerName(customerName)
                .assignedToId(assignedToId)
                .customerId(customerId)
                .createdBy(createdBy)
                .status(status)
                .priority(priority)
                .taskType(taskType)
                .build();

        Sort.Direction sortDirection = direction.equalsIgnoreCase(Sort.Direction.ASC.name()) ?
                Sort.Direction.ASC : Sort.Direction.DESC;
        Pageable pageable = PageRequest.of(page, size, Sort.by(sortDirection, resolveSortProperty(sort)));

        PageResponse<TaskSummaryResponse> response = taskService.searchTasks(criteria, pageable);
        return ResponseEntity.ok(ApiResponse.success("Task search completed successfully", response));
    }

    /**
     * Maps user-friendly sort property aliases to entity fields.
     */
    private String resolveSortProperty(String sort) {
        if ("customerName".equalsIgnoreCase(sort) || "companyName".equalsIgnoreCase(sort)) {
            return "customer.companyName";
        }
        return sort;
    }
}
