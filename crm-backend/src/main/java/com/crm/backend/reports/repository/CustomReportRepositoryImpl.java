package com.crm.backend.reports.repository;

import com.crm.backend.reports.dto.*;
import jakarta.persistence.EntityManager;
import jakarta.persistence.Query;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.List;

@Repository
@RequiredArgsConstructor
public class CustomReportRepositoryImpl implements CustomReportRepository {

    private final EntityManager entityManager;

    @Override
    public SalesOverviewDto getSalesOverview(ReportFilterRequest filter) {
        StringBuilder jpql = new StringBuilder("SELECT ")
                .append("SUM(CASE WHEN d.stage = com.crm.backend.deal.entity.DealStage.CLOSED_WON THEN d.value ELSE 0.0 END) as totalRevenue, ")
                .append("SUM(CASE WHEN d.status = com.crm.backend.deal.entity.DealStatus.ACTIVE THEN d.value ELSE 0.0 END) as pipelineValue, ")
                .append("SUM(CASE WHEN d.status = com.crm.backend.deal.entity.DealStatus.ACTIVE THEN (d.value * d.probability / 100.0) ELSE 0.0 END) as expectedRevenue, ")
                .append("SUM(CASE WHEN d.status = com.crm.backend.deal.entity.DealStatus.ACTIVE THEN 1 ELSE 0 END) as openDeals, ")
                .append("SUM(CASE WHEN d.stage = com.crm.backend.deal.entity.DealStage.CLOSED_WON THEN 1 ELSE 0 END) as wonDeals, ")
                .append("SUM(CASE WHEN d.stage = com.crm.backend.deal.entity.DealStage.CLOSED_LOST THEN 1 ELSE 0 END) as lostDeals, ")
                .append("SUM(CASE WHEN d.stage = com.crm.backend.deal.entity.DealStage.CLOSED_LOST THEN d.value ELSE 0.0 END) as lostRevenue ")
                .append("FROM Deal d WHERE d.isDeleted = false");

        Query query = buildDynamicQuery(jpql.toString(), filter, "d.createdAt", "d.assignedTo.id");
        Object[] result = (Object[]) query.getSingleResult();

        BigDecimal totalRevenue = getBigDecimal(result[0]);
        BigDecimal pipelineValue = getBigDecimal(result[1]);
        BigDecimal expectedRevenue = getBigDecimal(result[2]);
        Long openDeals = getLong(result[3]);
        Long wonDeals = getLong(result[4]);
        Long lostDeals = getLong(result[5]);
        BigDecimal lostRevenue = getBigDecimal(result[6]);

        Long totalClosed = wonDeals + lostDeals;
        Double winRate = totalClosed > 0 ? (wonDeals.doubleValue() / totalClosed) * 100 : 0.0;
        
        BigDecimal avgDealSize = wonDeals > 0 ? totalRevenue.divide(new BigDecimal(wonDeals), 2, RoundingMode.HALF_UP) : BigDecimal.ZERO;

        return SalesOverviewDto.builder()
                .totalRevenue(totalRevenue)
                .pipelineValue(pipelineValue)
                .expectedRevenue(expectedRevenue)
                .openDeals(openDeals)
                .wonDeals(wonDeals)
                .lostDeals(lostDeals)
                .lostRevenue(lostRevenue)
                .averageDealSize(avgDealSize)
                .winRate(winRate)
                .build();
    }

    @Override
    public LeadAnalyticsDto getLeadAnalytics(ReportFilterRequest filter) {
        StringBuilder jpql = new StringBuilder("SELECT ")
                .append("COUNT(l.id) as totalLeads, ")
                .append("SUM(CASE WHEN l.status = 'NEW' THEN 1 ELSE 0 END) as newLeads, ")
                .append("SUM(CASE WHEN l.status = 'QUALIFIED' THEN 1 ELSE 0 END) as qualifiedLeads, ")
                .append("SUM(CASE WHEN l.status = 'CONVERTED' THEN 1 ELSE 0 END) as convertedLeads, ")
                .append("SUM(CASE WHEN l.status = 'LOST' THEN 1 ELSE 0 END) as lostLeads ")
                .append("FROM Lead l WHERE l.isDeleted = false");

        Query query = buildDynamicQuery(jpql.toString(), filter, "l.createdAt", "l.assignedTo.id");
        Object[] result = (Object[]) query.getSingleResult();

        Long totalLeads = getLong(result[0]);
        Long newLeads = getLong(result[1]);
        Long qualifiedLeads = getLong(result[2]);
        Long convertedLeads = getLong(result[3]);
        Long lostLeads = getLong(result[4]);

        Double conversionRate = totalLeads > 0 ? (convertedLeads.doubleValue() / totalLeads) * 100 : 0.0;

        return LeadAnalyticsDto.builder()
                .totalLeads(totalLeads)
                .newLeads(newLeads)
                .qualifiedLeads(qualifiedLeads)
                .convertedLeads(convertedLeads)
                .lostLeads(lostLeads)
                .conversionRate(conversionRate)
                .build();
    }

    @Override
    public CustomerAnalyticsDto getCustomerAnalytics(ReportFilterRequest filter) {
        // assignedTo for customer
        StringBuilder jpql = new StringBuilder("SELECT ")
                .append("COUNT(c.id) as totalCustomers, ")
                .append("SUM(CASE WHEN c.status = 'ACTIVE' THEN 1 ELSE 0 END) as activeCustomers, ")
                .append("SUM(CASE WHEN c.status = 'INACTIVE' THEN 1 ELSE 0 END) as inactiveCustomers ")
                .append("FROM Customer c WHERE c.isDeleted = false");

        Query query = buildDynamicQuery(jpql.toString(), filter, "c.createdAt", "c.assignedUser.id");
        Object[] result = (Object[]) query.getSingleResult();

        Long totalCustomers = getLong(result[0]);
        Long activeCustomers = getLong(result[1]);
        Long inactiveCustomers = getLong(result[2]);

        // New customers this month
        String currentMonthJpql = "SELECT COUNT(c.id) FROM Customer c WHERE c.isDeleted = false AND YEAR(c.createdAt) = YEAR(CURRENT_DATE) AND MONTH(c.createdAt) = MONTH(CURRENT_DATE)";
        Query monthQuery = buildDynamicQuery(currentMonthJpql, filter, null, "c.assignedUser.id");
        Long newThisMonth = getLong(monthQuery.getSingleResult());

        return CustomerAnalyticsDto.builder()
                .totalCustomers(totalCustomers)
                .activeCustomers(activeCustomers)
                .inactiveCustomers(inactiveCustomers)
                .newCustomersThisMonth(newThisMonth)
                .build();
    }

    @Override
    public TaskAnalyticsDto getTaskAnalytics(ReportFilterRequest filter) {
        StringBuilder jpql = new StringBuilder("SELECT ")
                .append("COUNT(t.id) as totalTasks, ")
                .append("SUM(CASE WHEN t.status = 'COMPLETED' THEN 1 ELSE 0 END) as completedTasks, ")
                .append("SUM(CASE WHEN t.status != 'COMPLETED' AND t.status != 'CANCELLED' THEN 1 ELSE 0 END) as pendingTasks, ")
                .append("SUM(CASE WHEN t.dueDate < CURRENT_DATE AND t.status != 'COMPLETED' AND t.status != 'CANCELLED' THEN 1 ELSE 0 END) as overdueTasks ")
                .append("FROM Task t WHERE t.isDeleted = false");

        Query query = buildDynamicQuery(jpql.toString(), filter, "t.createdAt", "t.assignedTo.id");
        Object[] result = (Object[]) query.getSingleResult();

        Long totalTasks = getLong(result[0]);
        Long completedTasks = getLong(result[1]);
        Long pendingTasks = getLong(result[2]);
        Long overdueTasks = getLong(result[3]);

        Double completionRate = totalTasks > 0 ? (completedTasks.doubleValue() / totalTasks) * 100 : 0.0;

        return TaskAnalyticsDto.builder()
                .totalTasks(totalTasks)
                .completedTasks(completedTasks)
                .pendingTasks(pendingTasks)
                .overdueTasks(overdueTasks)
                .completionRate(completionRate)
                .build();
    }

    @Override
    public List<ChartDataDto> getRevenueTrend(ReportFilterRequest filter) {
        StringBuilder sql = new StringBuilder("SELECT DATE_FORMAT(actual_close_date, '%Y-%m') as m, SUM(value) as v ")
                .append("FROM deals WHERE is_deleted = 0 AND stage = 'CLOSED_WON' ");
                
        if (filter.getAssignedToId() != null) {
            sql.append(" AND assigned_to_id = :assignedToId");
        }
        if (filter.getStartDate() != null) {
            sql.append(" AND actual_close_date >= :startDate");
        }
        if (filter.getEndDate() != null) {
            sql.append(" AND actual_close_date <= :endDate");
        }
        sql.append(" GROUP BY m ORDER BY m ASC");

        Query query = entityManager.createNativeQuery(sql.toString());
        if (filter.getAssignedToId() != null) {
            query.setParameter("assignedToId", filter.getAssignedToId());
        }
        if (filter.getStartDate() != null) {
            query.setParameter("startDate", filter.getStartDate());
        }
        if (filter.getEndDate() != null) {
            query.setParameter("endDate", filter.getEndDate());
        }

        List<Object[]> results = query.getResultList();
        List<ChartDataDto> chartData = new ArrayList<>();
        for (Object[] r : results) {
            if (r[0] != null) {
                chartData.add(new ChartDataDto((String) r[0], getBigDecimal(r[1])));
            }
        }
        return chartData;
    }

    @Override
    public List<ChartDataDto> getDealsByStage(ReportFilterRequest filter) {
        StringBuilder jpql = new StringBuilder("SELECT d.stage, COUNT(d.id) FROM Deal d WHERE d.isDeleted = false ");
        Query query = buildGroupQuery(jpql.toString(), filter, "d.createdAt", "d.assignedTo.id", "d.stage");
        return mapToChartData(query.getResultList());
    }

    @Override
    public List<ChartDataDto> getLeadStatusDistribution(ReportFilterRequest filter) {
        StringBuilder jpql = new StringBuilder("SELECT l.status, COUNT(l.id) FROM Lead l WHERE l.isDeleted = false ");
        Query query = buildGroupQuery(jpql.toString(), filter, "l.createdAt", "l.assignedTo.id", "l.status");
        return mapToChartData(query.getResultList());
    }

    @Override
    public List<ChartDataDto> getTaskStatusDistribution(ReportFilterRequest filter) {
        StringBuilder jpql = new StringBuilder("SELECT t.status, COUNT(t.id) FROM Task t WHERE t.isDeleted = false ");
        Query query = buildGroupQuery(jpql.toString(), filter, "t.createdAt", "t.assignedTo.id", "t.status");
        return mapToChartData(query.getResultList());
    }

    @Override
    public List<UserPerformanceDto> getUserPerformance(ReportFilterRequest filter) {
        // This is a complex query requiring JOINs or multiple subqueries. Native SQL is better here.
        StringBuilder sql = new StringBuilder("SELECT u.id, CONCAT(u.first_name, ' ', u.last_name) as userName, ")
                .append("(SELECT COUNT(*) FROM leads l WHERE l.assigned_to_id = u.id AND l.is_deleted=0) as assignedLeads, ")
                .append("(SELECT COUNT(*) FROM leads l WHERE l.assigned_to_id = u.id AND l.status='CONVERTED' AND l.is_deleted=0) as convertedLeads, ")
                .append("(SELECT COUNT(*) FROM deals d WHERE d.assigned_to_id = u.id AND d.status!='CLOSED' AND d.is_deleted=0) as openDeals, ")
                .append("(SELECT COUNT(*) FROM deals d WHERE d.assigned_to_id = u.id AND d.stage='CLOSED_WON' AND d.is_deleted=0) as closedDeals, ")
                .append("(SELECT SUM(d.value) FROM deals d WHERE d.assigned_to_id = u.id AND d.stage='CLOSED_WON' AND d.is_deleted=0) as revenueGenerated, ")
                .append("(SELECT COUNT(*) FROM tasks t WHERE t.assigned_to_id = u.id AND t.status='COMPLETED' AND t.is_deleted=0) as completedTasks ")
                .append("FROM users u WHERE u.is_deleted = 0 ");
                
        if (filter.getAssignedToId() != null) {
            sql.append(" AND u.id = :assignedToId");
        }
        sql.append(" ORDER BY revenueGenerated DESC");

        Query query = entityManager.createNativeQuery(sql.toString());
        if (filter.getAssignedToId() != null) {
            query.setParameter("assignedToId", filter.getAssignedToId());
        }

        List<Object[]> results = query.getResultList();
        List<UserPerformanceDto> performanceList = new ArrayList<>();
        for (Object[] r : results) {
            performanceList.add(UserPerformanceDto.builder()
                    .userId(getLong(r[0]))
                    .userName((String) r[1])
                    .assignedLeads(getLong(r[2]))
                    .convertedLeads(getLong(r[3]))
                    .openDeals(getLong(r[4]))
                    .closedDeals(getLong(r[5]))
                    .revenueGenerated(getBigDecimal(r[6]))
                    .completedTasks(getLong(r[7]))
                    .build());
        }
        return performanceList;
    }

    @Override
    public ActivityAnalyticsDto getActivityAnalytics(ReportFilterRequest filter) {
        // Most Active Users
        Query usersQuery = entityManager.createNativeQuery("SELECT performed_by_user_name, COUNT(*) as c FROM activities GROUP BY performed_by_user_name ORDER BY c DESC LIMIT 5");
        List<ChartDataDto> users = mapToChartDataString(usersQuery.getResultList());

        // Activities by Day
        Query datesQuery = entityManager.createNativeQuery("SELECT DATE(created_at) as d, COUNT(*) as c FROM activities GROUP BY DATE(created_at) ORDER BY d ASC LIMIT 30");
        List<ChartDataDto> dates = mapToChartDataString(datesQuery.getResultList());
        
        return ActivityAnalyticsDto.builder()
                .mostActiveUsers(users)
                .activitiesByDay(dates)
                .build();
    }

    // --- Helpers ---
    
    private Query buildDynamicQuery(String baseJpql, ReportFilterRequest filter, String dateField, String userField) {
        StringBuilder jpql = new StringBuilder(baseJpql);
        
        if (filter.getAssignedToId() != null && userField != null) {
            jpql.append(" AND ").append(userField).append(" = :assignedToId");
        }
        if (filter.getStartDate() != null && dateField != null) {
            jpql.append(" AND ").append(dateField).append(" >= :startDate");
        }
        if (filter.getEndDate() != null && dateField != null) {
            jpql.append(" AND ").append(dateField).append(" <= :endDate");
        }
        
        Query query = entityManager.createQuery(jpql.toString());
        setQueryParameters(query, filter);
        return query;
    }
    
    private Query buildGroupQuery(String baseJpql, ReportFilterRequest filter, String dateField, String userField, String groupByField) {
        StringBuilder jpql = new StringBuilder(baseJpql);
        
        if (filter.getAssignedToId() != null && userField != null) {
            jpql.append(" AND ").append(userField).append(" = :assignedToId");
        }
        if (filter.getStartDate() != null && dateField != null) {
            jpql.append(" AND ").append(dateField).append(" >= :startDate");
        }
        if (filter.getEndDate() != null && dateField != null) {
            jpql.append(" AND ").append(dateField).append(" <= :endDate");
        }
        jpql.append(" GROUP BY ").append(groupByField);
        
        Query query = entityManager.createQuery(jpql.toString());
        setQueryParameters(query, filter);
        return query;
    }
    
    private void setQueryParameters(Query query, ReportFilterRequest filter) {
        if (filter.getAssignedToId() != null && query.getParameters().stream().anyMatch(p -> p.getName().equals("assignedToId"))) {
            query.setParameter("assignedToId", filter.getAssignedToId());
        }
        if (filter.getStartDate() != null && query.getParameters().stream().anyMatch(p -> p.getName().equals("startDate"))) {
            query.setParameter("startDate", filter.getStartDate().atStartOfDay());
        }
        if (filter.getEndDate() != null && query.getParameters().stream().anyMatch(p -> p.getName().equals("endDate"))) {
            query.setParameter("endDate", filter.getEndDate().atTime(23, 59, 59));
        }
    }

    private Long getLong(Object obj) {
        if (obj == null) return 0L;
        if (obj instanceof Number) return ((Number) obj).longValue();
        return 0L;
    }

    private BigDecimal getBigDecimal(Object obj) {
        if (obj == null) return BigDecimal.ZERO;
        if (obj instanceof BigDecimal) return (BigDecimal) obj;
        if (obj instanceof Number) return BigDecimal.valueOf(((Number) obj).doubleValue());
        return BigDecimal.ZERO;
    }
    
    private List<ChartDataDto> mapToChartData(List<Object[]> results) {
        List<ChartDataDto> list = new ArrayList<>();
        for (Object[] row : results) {
            String label = row[0] != null ? row[0].toString() : "Unknown";
            Number value = row[1] != null ? (Number) row[1] : 0;
            list.add(new ChartDataDto(label, value));
        }
        return list;
    }

    private List<ChartDataDto> mapToChartDataString(List<Object[]> results) {
        List<ChartDataDto> list = new ArrayList<>();
        for (Object[] row : results) {
            String label = row[0] != null ? row[0].toString() : "Unknown";
            Number value = row[1] != null ? (Number) row[1] : 0;
            list.add(new ChartDataDto(label, value));
        }
        return list;
    }
}


