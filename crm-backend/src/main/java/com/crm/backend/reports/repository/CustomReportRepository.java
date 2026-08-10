package com.crm.backend.reports.repository;

import com.crm.backend.reports.dto.*;
import java.util.List;

public interface CustomReportRepository {
    SalesOverviewDto getSalesOverview(ReportFilterRequest filter);
    LeadAnalyticsDto getLeadAnalytics(ReportFilterRequest filter);
    CustomerAnalyticsDto getCustomerAnalytics(ReportFilterRequest filter);
    TaskAnalyticsDto getTaskAnalytics(ReportFilterRequest filter);
    
    List<ChartDataDto> getRevenueTrend(ReportFilterRequest filter);
    List<ChartDataDto> getDealsByStage(ReportFilterRequest filter);
    List<ChartDataDto> getLeadStatusDistribution(ReportFilterRequest filter);
    List<ChartDataDto> getTaskStatusDistribution(ReportFilterRequest filter);
    
    List<UserPerformanceDto> getUserPerformance(ReportFilterRequest filter);
    ActivityAnalyticsDto getActivityAnalytics(ReportFilterRequest filter);
}


