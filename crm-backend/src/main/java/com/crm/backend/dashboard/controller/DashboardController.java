package com.crm.backend.dashboard.controller;

import com.crm.backend.common.ApiResponse;
import com.crm.backend.dashboard.dto.DashboardResponse;
import com.crm.backend.dashboard.service.DashboardService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Controller exposing RESTful API for role-based dashboard statistics.
 */
@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
@Tag(name = "Dashboard", description = "Endpoint for role-aware dashboard statistics")
public class DashboardController {

    private final DashboardService dashboardService;

    /**
     * Retrieves dynamic dashboard metrics customized to the authenticated role.
     * Accessible by: ADMIN, MANAGER, SALES, SUPPORT
     */
    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'CRM_MANAGER', 'HR_MANAGER', 'SALES', 'SUPPORT')")
    @Operation(summary = "Get role-based dashboard stats", description = "Returns role-scoped dashboard metrics (Admin, Manager, Sales, Support).")
    public ResponseEntity<ApiResponse<DashboardResponse>> getDashboardData() {
        DashboardResponse response = dashboardService.getDashboardMetrics();
        return ResponseEntity.ok(ApiResponse.success("Dashboard metrics retrieved successfully", response));
    }
}


