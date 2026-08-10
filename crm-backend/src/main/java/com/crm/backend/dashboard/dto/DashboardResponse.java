package com.crm.backend.dashboard.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Map;

/**
 * Unified DTO payload for role-aware dashboard statistics.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class DashboardResponse {

    private String role;

    // Admin Specific Metrics
    private Long totalCustomers;
    private Long totalUsers;
    private Long activeUsers;
    private Long openTasks;
    private Long completedTasks;
    private Double revenue;

    // Manager Specific Metrics
    private Long assignedTasks;
    private Long pendingTasks;
    private Long overdueTasks;
    private Long customersManaged;

    // Sales Specific Metrics
    private Long myTasks;
    private Long todaysDue;

    // Lead Metrics
    private Long totalLeads;
    private Long newLeads;
    private Long qualifiedLeads;
    private Long convertedLeads;
    private Long lostLeads;
    private Double leadConversionRate;

    // Deal Metrics
    private Long totalDeals;
    private Long openDeals;
    private Long wonDeals;
    private Long lostDeals;
    private Double dealWinRate;
    private Double expectedRevenue;
    private Double averageDealSize;

    // HR Overview & System Command Center Metrics
    private Long totalEmployees;
    private Long totalDepartments;
    private String systemHealth;
    private Long activeSessions;
    private String dbStatus;
    private String apiStatus;
    private String storageUsage;
    private Integer recentErrors;

    // Additional generic role stats map for flexibility
    private Map<String, Object> metrics;
}


