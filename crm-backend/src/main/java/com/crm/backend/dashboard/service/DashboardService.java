package com.crm.backend.dashboard.service;

import com.crm.backend.dashboard.dto.DashboardResponse;

/**
 * Service interface for role-based dashboard metrics calculation.
 */
public interface DashboardService {

    /**
     * Calculates and returns dynamic dashboard metrics for the authenticated user's role.
     *
     * @return DashboardResponse containing role-specific statistics
     */
    DashboardResponse getDashboardMetrics();
}


