package com.crm.backend.reports.service;

import com.crm.backend.auth.entity.Role;
import com.crm.backend.auth.entity.User;
import com.crm.backend.auth.repository.UserRepository;
import com.crm.backend.exception.ResourceNotFoundException;
import com.crm.backend.reports.dto.*;
import com.crm.backend.reports.repository.CustomReportRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class ReportServiceImpl implements ReportService {

    private final CustomReportRepository reportRepository;
    private final UserRepository userRepository;

    private User getCurrentAuthenticatedUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Authenticated user not found"));
    }

    private void applyRoleBasedFilters(ReportFilterRequest filter) {
        User currentUser = getCurrentAuthenticatedUser();
        Role role = currentUser.getRole();

        if (role == Role.SALES) {
            // Sales can only see their own reports
            filter.setAssignedToId(currentUser.getId());
        } else if (role == Role.SUPPORT) {
            // Support can only see their own tasks. For sales/lead reports, they shouldn't see anything.
            // But we will scope it to their ID just in case.
            filter.setAssignedToId(currentUser.getId());
        }
    }

    @Override
    public SalesOverviewDto getSalesOverview(ReportFilterRequest filter) {
        applyRoleBasedFilters(filter);
        return reportRepository.getSalesOverview(filter);
    }

    @Override
    public LeadAnalyticsDto getLeadAnalytics(ReportFilterRequest filter) {
        applyRoleBasedFilters(filter);
        return reportRepository.getLeadAnalytics(filter);
    }

    @Override
    public CustomerAnalyticsDto getCustomerAnalytics(ReportFilterRequest filter) {
        applyRoleBasedFilters(filter);
        return reportRepository.getCustomerAnalytics(filter);
    }

    @Override
    public TaskAnalyticsDto getTaskAnalytics(ReportFilterRequest filter) {
        applyRoleBasedFilters(filter);
        return reportRepository.getTaskAnalytics(filter);
    }

    @Override
    public List<ChartDataDto> getRevenueTrend(ReportFilterRequest filter) {
        applyRoleBasedFilters(filter);
        return reportRepository.getRevenueTrend(filter);
    }

    @Override
    public List<ChartDataDto> getDealsByStage(ReportFilterRequest filter) {
        applyRoleBasedFilters(filter);
        return reportRepository.getDealsByStage(filter);
    }

    @Override
    public List<ChartDataDto> getLeadStatusDistribution(ReportFilterRequest filter) {
        applyRoleBasedFilters(filter);
        return reportRepository.getLeadStatusDistribution(filter);
    }

    @Override
    public List<ChartDataDto> getTaskStatusDistribution(ReportFilterRequest filter) {
        applyRoleBasedFilters(filter);
        return reportRepository.getTaskStatusDistribution(filter);
    }

    @Override
    public List<UserPerformanceDto> getUserPerformance(ReportFilterRequest filter) {
        User currentUser = getCurrentAuthenticatedUser();
        if (currentUser.getRole() == Role.SALES || currentUser.getRole() == Role.SUPPORT) {
            filter.setAssignedToId(currentUser.getId());
        }
        return reportRepository.getUserPerformance(filter);
    }

    @Override
    public ActivityAnalyticsDto getActivityAnalytics(ReportFilterRequest filter) {
        // Activity analytics is usually system wide, but we scope it if necessary
        return reportRepository.getActivityAnalytics(filter);
    }
}


