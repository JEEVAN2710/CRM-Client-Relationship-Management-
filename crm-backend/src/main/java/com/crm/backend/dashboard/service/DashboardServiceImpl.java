package com.crm.backend.dashboard.service;

import com.crm.backend.auth.entity.Role;
import com.crm.backend.auth.entity.User;
import com.crm.backend.auth.repository.UserRepository;
import com.crm.backend.customer.repository.CustomerRepository;
import com.crm.backend.dashboard.dto.DashboardResponse;
import com.crm.backend.exception.BadRequestException;
import com.crm.backend.exception.ResourceNotFoundException;
import com.crm.backend.task.entity.Task;
import com.crm.backend.task.entity.TaskStatus;
import com.crm.backend.task.repository.TaskRepository;
import com.crm.backend.lead.repository.LeadRepository;
import com.crm.backend.lead.entity.LeadStatus;
import com.crm.backend.lead.entity.Lead;
import com.crm.backend.deal.repository.DealRepository;
import com.crm.backend.deal.entity.DealStatus;
import com.crm.backend.deal.entity.DealStage;
import com.crm.backend.deal.entity.Deal;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

import com.crm.backend.hr.employee.repository.EmployeeRepository;

/**
 * Service implementation computing role-aware dashboard statistics.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class DashboardServiceImpl implements DashboardService {

    private final TaskRepository taskRepository;
    private final CustomerRepository customerRepository;
    private final UserRepository userRepository;
    private final LeadRepository leadRepository;
    private final DealRepository dealRepository;
    private final EmployeeRepository employeeRepository;

    @Override
    @Transactional(readOnly = true)
    public DashboardResponse getDashboardMetrics() {
        User currentUser = getCurrentAuthenticatedUser();
        Role role = currentUser.getRole();
        log.info("Calculating dashboard metrics for user: {} with role: {}", currentUser.getEmail(), role);

        LocalDate today = LocalDate.now();

        if (role == Role.ADMIN) {
            long totalCust = customerRepository.findAll().stream().filter(c -> !c.isDeleted()).count();
            long totalUsrs = userRepository.findAll().stream().filter(u -> !u.isDeleted()).count();
            long activeUsrs = userRepository.findAll().stream().filter(u -> u.isEnabled() && !u.isDeleted()).count();

            Specification<Task> activeTasksSpec = (root, query, cb) -> cb.equal(root.get("isDeleted"), false);
            List<Task> allActiveTasks = taskRepository.findAll(activeTasksSpec);

            long openCount = allActiveTasks.stream().filter(t -> t.getStatus() != TaskStatus.COMPLETED && t.getStatus() != TaskStatus.CANCELLED).count();
            long completedCount = allActiveTasks.stream().filter(t -> t.getStatus() == TaskStatus.COMPLETED).count();

            List<Lead> allLeads = leadRepository.findAll().stream().filter(l -> !l.isDeleted()).toList();
            long totalLeads = allLeads.size();
            long newLeads = allLeads.stream().filter(l -> l.getStatus() == LeadStatus.NEW).count();
            long qualifiedLeads = allLeads.stream().filter(l -> l.getStatus() == LeadStatus.QUALIFIED).count();
            long convertedLeads = allLeads.stream().filter(l -> l.getStatus() == LeadStatus.CONVERTED).count();
            long lostLeads = allLeads.stream().filter(l -> l.getStatus() == LeadStatus.LOST).count();
            double conversionRate = totalLeads == 0 ? 0.0 : Math.round((double) convertedLeads / totalLeads * 1000.0) / 10.0;

            List<Deal> allDeals = dealRepository.findAll().stream().filter(d -> !d.isDeleted()).toList();
            long totalDeals = allDeals.size();
            long openDeals = allDeals.stream().filter(d -> d.getStatus() == DealStatus.ACTIVE).count();
            long wonDeals = allDeals.stream().filter(d -> d.getStage() == DealStage.CLOSED_WON).count();
            long lostDealsTotal = allDeals.stream().filter(d -> d.getStage() == DealStage.CLOSED_LOST).count();
            double winRate = (wonDeals + lostDealsTotal) == 0 ? 0.0 : Math.round((double) wonDeals / (wonDeals + lostDealsTotal) * 1000.0) / 10.0;
            double expectedRevenue = allDeals.stream().filter(d -> d.getStatus() == DealStatus.ACTIVE && d.getExpectedRevenue() != null).mapToDouble(d -> d.getExpectedRevenue().doubleValue()).sum();
            double totalWonRevenue = allDeals.stream().filter(d -> d.getStage() == DealStage.CLOSED_WON && d.getValue() != null).mapToDouble(d -> d.getValue().doubleValue()).sum();
            double averageDealSize = wonDeals == 0 ? 0.0 : Math.round(totalWonRevenue / wonDeals * 100.0) / 100.0;

            long totalEmployees = employeeRepository.countByIsDeletedFalse();
            long totalDepts = employeeRepository.countDistinctDepartments();

            return DashboardResponse.builder()
                    .role("ADMIN")
                    .totalCustomers(totalCust)
                    .totalUsers(totalUsrs)
                    .activeUsers(activeUsrs)
                    .totalEmployees(totalEmployees)
                    .totalDepartments(totalDepts)
                    .systemHealth("100% OPERATIONAL")
                    .activeSessions(activeUsrs)
                    .dbStatus("ONLINE (MySQL 8)")
                    .apiStatus("200 OK (SPRING BOOT)")
                    .storageUsage("1.2 GB / 50 GB")
                    .recentErrors(0)
                    .openTasks(openCount)
                    .completedTasks(completedCount)
                    .revenue(totalWonRevenue)
                    .totalLeads(totalLeads)
                    .newLeads(newLeads)
                    .qualifiedLeads(qualifiedLeads)
                    .convertedLeads(convertedLeads)
                    .lostLeads(lostLeads)
                    .leadConversionRate(conversionRate)
                    .totalDeals(totalDeals)
                    .openDeals(openDeals)
                    .wonDeals(wonDeals)
                    .lostDeals(lostDealsTotal)
                    .dealWinRate(winRate)
                    .expectedRevenue(expectedRevenue)
                    .averageDealSize(averageDealSize)
                    .build();
        }

        if (role == Role.CRM_MANAGER) {
            Specification<Task> teamSpec = (root, query, cb) -> cb.and(
                    cb.equal(root.get("isDeleted"), false),
                    cb.or(
                            cb.equal(root.get("assignedTo").get("id"), currentUser.getId()),
                            cb.equal(root.get("createdBy"), currentUser.getEmail()),
                            root.get("assignedTo").get("role").in(Role.SALES, Role.SUPPORT)
                    )
            );
            List<Task> teamTasks = taskRepository.findAll(teamSpec);

            long assigned = teamTasks.size();
            long completed = teamTasks.stream().filter(t -> t.getStatus() == TaskStatus.COMPLETED).count();
            long pending = teamTasks.stream().filter(t -> t.getStatus() != TaskStatus.COMPLETED && t.getStatus() != TaskStatus.CANCELLED).count();
            long overdue = teamTasks.stream().filter(t -> t.getDueDate() != null && t.getDueDate().isBefore(today) && t.getStatus() != TaskStatus.COMPLETED && t.getStatus() != TaskStatus.CANCELLED).count();
            long custManaged = customerRepository.count();

            List<Lead> teamLeads = leadRepository.findAll().stream().filter(l -> !l.isDeleted() && (
                    l.getAssignedTo() == null || l.getAssignedTo().getId().equals(currentUser.getId()) || l.getAssignedTo().getRole() == Role.SALES || l.getAssignedTo().getRole() == Role.SUPPORT
            )).toList();
            long totalLeads = teamLeads.size();
            long newLeads = teamLeads.stream().filter(l -> l.getStatus() == LeadStatus.NEW).count();
            long qualifiedLeads = teamLeads.stream().filter(l -> l.getStatus() == LeadStatus.QUALIFIED).count();
            long convertedLeads = teamLeads.stream().filter(l -> l.getStatus() == LeadStatus.CONVERTED).count();
            long lostLeads = teamLeads.stream().filter(l -> l.getStatus() == LeadStatus.LOST).count();
            double conversionRate = totalLeads == 0 ? 0.0 : Math.round((double) convertedLeads / totalLeads * 1000.0) / 10.0;

            List<Deal> allDeals = dealRepository.findAll().stream().filter(d -> !d.isDeleted()).toList();
            long totalDeals = allDeals.size();
            long openDeals = allDeals.stream().filter(d -> d.getStatus() == DealStatus.ACTIVE).count();
            long wonDeals = allDeals.stream().filter(d -> d.getStage() == DealStage.CLOSED_WON).count();
            long lostDealsTotal = allDeals.stream().filter(d -> d.getStage() == DealStage.CLOSED_LOST).count();
            double winRate = (wonDeals + lostDealsTotal) == 0 ? 0.0 : Math.round((double) wonDeals / (wonDeals + lostDealsTotal) * 1000.0) / 10.0;
            double expectedRevenue = allDeals.stream().filter(d -> d.getStatus() == DealStatus.ACTIVE && d.getExpectedRevenue() != null).mapToDouble(d -> d.getExpectedRevenue().doubleValue()).sum();
            double averageDealSize = totalDeals == 0 ? 0.0 : Math.round(allDeals.stream().filter(d -> d.getValue() != null).mapToDouble(d -> d.getValue().doubleValue()).sum() / totalDeals * 100.0) / 100.0;

            return DashboardResponse.builder()
                    .role("MANAGER")
                    .assignedTasks(assigned)
                    .completedTasks(completed)
                    .pendingTasks(pending)
                    .overdueTasks(overdue)
                    .customersManaged(custManaged)
                    .totalLeads(totalLeads)
                    .newLeads(newLeads)
                    .qualifiedLeads(qualifiedLeads)
                    .convertedLeads(convertedLeads)
                    .lostLeads(lostLeads)
                    .leadConversionRate(conversionRate)
                    .totalDeals(totalDeals)
                    .openDeals(openDeals)
                    .wonDeals(wonDeals)
                    .lostDeals(lostDealsTotal)
                    .dealWinRate(winRate)
                    .expectedRevenue(expectedRevenue)
                    .averageDealSize(averageDealSize)
                    .build();
        }

        if (role == Role.SALES) {
            Specification<Task> mySpec = (root, query, cb) -> cb.and(
                    cb.equal(root.get("isDeleted"), false),
                    cb.equal(root.get("assignedTo").get("id"), currentUser.getId())
            );
            List<Task> myTasksList = taskRepository.findAll(mySpec);

            long totalMyTasks = myTasksList.size();
            long completed = myTasksList.stream().filter(t -> t.getStatus() == TaskStatus.COMPLETED).count();
            long pending = myTasksList.stream().filter(t -> t.getStatus() != TaskStatus.COMPLETED && t.getStatus() != TaskStatus.CANCELLED).count();
            long overdue = myTasksList.stream().filter(t -> t.getDueDate() != null && t.getDueDate().isBefore(today) && t.getStatus() != TaskStatus.COMPLETED && t.getStatus() != TaskStatus.CANCELLED).count();
            long dueToday = myTasksList.stream().filter(t -> t.getDueDate() != null && t.getDueDate().equals(today) && t.getStatus() != TaskStatus.COMPLETED && t.getStatus() != TaskStatus.CANCELLED).count();

            List<Lead> myLeads = leadRepository.findAll().stream().filter(l -> !l.isDeleted() && l.getAssignedTo() != null && l.getAssignedTo().getId().equals(currentUser.getId())).toList();
            long totalLeads = myLeads.size();
            long newLeads = myLeads.stream().filter(l -> l.getStatus() == LeadStatus.NEW).count();
            long qualifiedLeads = myLeads.stream().filter(l -> l.getStatus() == LeadStatus.QUALIFIED).count();
            long convertedLeads = myLeads.stream().filter(l -> l.getStatus() == LeadStatus.CONVERTED).count();
            long lostLeads = myLeads.stream().filter(l -> l.getStatus() == LeadStatus.LOST).count();
            double conversionRate = totalLeads == 0 ? 0.0 : Math.round((double) convertedLeads / totalLeads * 1000.0) / 10.0;

            List<Deal> myDeals = dealRepository.findAll().stream().filter(d -> !d.isDeleted() && d.getAssignedTo() != null && d.getAssignedTo().getId().equals(currentUser.getId())).toList();
            long totalDeals = myDeals.size();
            long openDeals = myDeals.stream().filter(d -> d.getStatus() == DealStatus.ACTIVE).count();
            long wonDeals = myDeals.stream().filter(d -> d.getStage() == DealStage.CLOSED_WON).count();
            long lostDealsTotal = myDeals.stream().filter(d -> d.getStage() == DealStage.CLOSED_LOST).count();
            double winRate = (wonDeals + lostDealsTotal) == 0 ? 0.0 : Math.round((double) wonDeals / (wonDeals + lostDealsTotal) * 1000.0) / 10.0;
            double expectedRevenue = myDeals.stream().filter(d -> d.getStatus() == DealStatus.ACTIVE && d.getExpectedRevenue() != null).mapToDouble(d -> d.getExpectedRevenue().doubleValue()).sum();
            double averageDealSize = totalDeals == 0 ? 0.0 : Math.round(myDeals.stream().filter(d -> d.getValue() != null).mapToDouble(d -> d.getValue().doubleValue()).sum() / totalDeals * 100.0) / 100.0;

            return DashboardResponse.builder()
                    .role("SALES")
                    .myTasks(totalMyTasks)
                    .completedTasks(completed)
                    .pendingTasks(pending)
                    .overdueTasks(overdue)
                    .todaysDue(dueToday)
                    .totalLeads(totalLeads)
                    .newLeads(newLeads)
                    .qualifiedLeads(qualifiedLeads)
                    .convertedLeads(convertedLeads)
                    .lostLeads(lostLeads)
                    .leadConversionRate(conversionRate)
                    .totalDeals(totalDeals)
                    .openDeals(openDeals)
                    .wonDeals(wonDeals)
                    .lostDeals(lostDealsTotal)
                    .dealWinRate(winRate)
                    .expectedRevenue(expectedRevenue)
                    .averageDealSize(averageDealSize)
                    .build();
        }

        // SUPPORT Role
        Specification<Task> supportSpec = (root, query, cb) -> cb.and(
                cb.equal(root.get("isDeleted"), false),
                cb.equal(root.get("assignedTo").get("id"), currentUser.getId())
        );
        List<Task> supportTasks = taskRepository.findAll(supportSpec);

        long assigned = supportTasks.size();
        long completed = supportTasks.stream().filter(t -> t.getStatus() == TaskStatus.COMPLETED).count();
        long pending = supportTasks.stream().filter(t -> t.getStatus() != TaskStatus.COMPLETED && t.getStatus() != TaskStatus.CANCELLED).count();
        long overdue = supportTasks.stream().filter(t -> t.getDueDate() != null && t.getDueDate().isBefore(today) && t.getStatus() != TaskStatus.COMPLETED && t.getStatus() != TaskStatus.CANCELLED).count();

        return DashboardResponse.builder()
                .role("SUPPORT")
                .assignedTasks(assigned)
                .completedTasks(completed)
                .pendingTasks(pending)
                .overdueTasks(overdue)
                .build();
    }

    private User getCurrentAuthenticatedUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())) {
            throw new BadRequestException("No authenticated user found in security context.");
        }
        String username = authentication.getName();
        log.debug("Resolved authenticated user from SecurityContext: {}", username);
        return userRepository.findByEmail(username)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", username));
    }
}



