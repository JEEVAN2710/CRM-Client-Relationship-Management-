package com.crm.backend.reports.controller;

import com.crm.backend.reports.dto.*;
import com.crm.backend.reports.service.ReportService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/v1/reports")
@RequiredArgsConstructor
@Tag(name = "Reports & Analytics", description = "Endpoints for CRM Analytics and Reports")
public class ReportController {

    private final ReportService reportService;

    private ReportFilterRequest buildFilter(LocalDate startDate, LocalDate endDate, Long assignedToId) {
        return ReportFilterRequest.builder()
                .startDate(startDate)
                .endDate(endDate)
                .assignedToId(assignedToId)
                .build();
    }

    @GetMapping("/sales/summary")
    @Operation(summary = "Get Sales Overview KPIs")
    public ResponseEntity<SalesOverviewDto> getSalesOverview(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @RequestParam(required = false) Long assignedToId) {
        return ResponseEntity.ok(reportService.getSalesOverview(buildFilter(startDate, endDate, assignedToId)));
    }

    @GetMapping("/leads/summary")
    @Operation(summary = "Get Lead Analytics")
    public ResponseEntity<LeadAnalyticsDto> getLeadAnalytics(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @RequestParam(required = false) Long assignedToId) {
        return ResponseEntity.ok(reportService.getLeadAnalytics(buildFilter(startDate, endDate, assignedToId)));
    }

    @GetMapping("/customers/summary")
    @Operation(summary = "Get Customer Analytics")
    public ResponseEntity<CustomerAnalyticsDto> getCustomerAnalytics(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @RequestParam(required = false) Long assignedToId) {
        return ResponseEntity.ok(reportService.getCustomerAnalytics(buildFilter(startDate, endDate, assignedToId)));
    }

    @GetMapping("/tasks/summary")
    @Operation(summary = "Get Task Analytics")
    public ResponseEntity<TaskAnalyticsDto> getTaskAnalytics(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @RequestParam(required = false) Long assignedToId) {
        return ResponseEntity.ok(reportService.getTaskAnalytics(buildFilter(startDate, endDate, assignedToId)));
    }

    @GetMapping("/users/performance")
    @Operation(summary = "Get User Performance Leaderboard")
    public ResponseEntity<List<UserPerformanceDto>> getUserPerformance(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @RequestParam(required = false) Long assignedToId) {
        return ResponseEntity.ok(reportService.getUserPerformance(buildFilter(startDate, endDate, assignedToId)));
    }

    @GetMapping("/activities/summary")
    @Operation(summary = "Get Activity Analytics")
    public ResponseEntity<ActivityAnalyticsDto> getActivityAnalytics(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @RequestParam(required = false) Long assignedToId) {
        return ResponseEntity.ok(reportService.getActivityAnalytics(buildFilter(startDate, endDate, assignedToId)));
    }

    @GetMapping("/charts/revenue-trend")
    @Operation(summary = "Get Revenue Trend Chart Data")
    public ResponseEntity<List<ChartDataDto>> getRevenueTrend(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @RequestParam(required = false) Long assignedToId) {
        return ResponseEntity.ok(reportService.getRevenueTrend(buildFilter(startDate, endDate, assignedToId)));
    }

    @GetMapping("/charts/pipeline")
    @Operation(summary = "Get Deals By Stage Chart Data")
    public ResponseEntity<List<ChartDataDto>> getDealsByStage(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @RequestParam(required = false) Long assignedToId) {
        return ResponseEntity.ok(reportService.getDealsByStage(buildFilter(startDate, endDate, assignedToId)));
    }

    @GetMapping("/charts/lead-status")
    @Operation(summary = "Get Lead Status Chart Data")
    public ResponseEntity<List<ChartDataDto>> getLeadStatusDistribution(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @RequestParam(required = false) Long assignedToId) {
        return ResponseEntity.ok(reportService.getLeadStatusDistribution(buildFilter(startDate, endDate, assignedToId)));
    }

    @GetMapping("/charts/task-status")
    @Operation(summary = "Get Task Status Chart Data")
    public ResponseEntity<List<ChartDataDto>> getTaskStatusDistribution(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @RequestParam(required = false) Long assignedToId) {
        return ResponseEntity.ok(reportService.getTaskStatusDistribution(buildFilter(startDate, endDate, assignedToId)));
    }
}


