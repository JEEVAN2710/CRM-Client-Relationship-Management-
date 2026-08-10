package com.crm.backend.workqueue.controller;

import com.crm.backend.common.ApiResponse;
import com.crm.backend.workqueue.dto.WorkQueueItemDto;
import com.crm.backend.workqueue.service.WorkQueueService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * Controller exposing RESTful API for role-based Work Queue items.
 */
@RestController
@RequestMapping("/api/workqueue")
@RequiredArgsConstructor
@Tag(name = "Work Queue", description = "Endpoint for dynamic role-filtered work queue items")
public class WorkQueueController {

    private final WorkQueueService workQueueService;

    /**
     * Retrieves dynamic work queue items based on authenticated role.
     * Accessible by: ADMIN, MANAGER, SALES, SUPPORT
     */
    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'CRM_MANAGER', 'PROJECT_MANAGER', 'HR_MANAGER', 'HR_EXECUTIVE', 'SALES', 'SUPPORT')")
    @Operation(summary = "Get role-based work queue", description = "Returns dynamic work queue items (Admin: all, Manager: team, Sales/Support: personal).")
    public ResponseEntity<ApiResponse<List<WorkQueueItemDto>>> getWorkQueue() {
        List<WorkQueueItemDto> response = workQueueService.getWorkQueueItems();
        return ResponseEntity.ok(ApiResponse.success("Work queue items retrieved successfully", response));
    }
}


