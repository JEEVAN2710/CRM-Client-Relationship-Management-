package com.crm.backend.hr.employee.serviceImpl;

import com.crm.backend.activity.dto.RecordActivityRequest;
import com.crm.backend.activity.entity.ActivityType;
import com.crm.backend.activity.entity.EntityType;
import com.crm.backend.activity.entity.Severity;
import com.crm.backend.activity.service.ActivityService;
import com.crm.backend.auth.entity.User;
import com.crm.backend.auth.repository.UserRepository;
import com.crm.backend.common.PageResponse;
import com.crm.backend.hr.employee.dto.*;
import com.crm.backend.hr.employee.entity.Employee;
import com.crm.backend.hr.employee.enums.EmploymentStatus;
import com.crm.backend.hr.employee.exception.DuplicateEmployeeException;
import com.crm.backend.hr.employee.exception.EmployeeNotFoundException;
import com.crm.backend.hr.employee.mapper.EmployeeMapper;
import com.crm.backend.hr.employee.repository.EmployeeRepository;
import com.crm.backend.hr.employee.repository.EmployeeSpecification;
import com.crm.backend.hr.employee.service.EmployeeService;
import com.crm.backend.hr.leave.repository.LeaveRequestRepository;
import com.crm.backend.hr.leave.enums.LeaveStatus;
import com.crm.backend.notification.dto.NotificationCreateDto;
import com.crm.backend.notification.enums.NotificationPriority;
import com.crm.backend.notification.enums.NotificationType;
import com.crm.backend.notification.service.NotificationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class EmployeeServiceImpl implements EmployeeService {

    private final EmployeeRepository employeeRepository;
    private final EmployeeMapper employeeMapper;
    private final ActivityService activityService;
    private final NotificationService notificationService;
    private final UserRepository userRepository;
    private final LeaveRequestRepository leaveRequestRepository;

    @Override
    @Transactional
    public EmployeeResponse createEmployee(CreateEmployeeRequest request) {
        try {
            userRepository.findById(request.getUserId())
                    .orElseThrow(() -> new EmployeeNotFoundException("User not found with ID: " + request.getUserId()));

            if (employeeRepository.existsByUserIdAndIsDeletedFalse(request.getUserId())) {
                throw new DuplicateEmployeeException("Employee already exists for user ID: " + request.getUserId());
            }

            if (employeeRepository.existsByEmailAndIsDeletedFalse(request.getEmail())) {
                throw new DuplicateEmployeeException("Employee already exists with email: " + request.getEmail());
            }

            Employee employee = employeeMapper.toEntity(request);
            employee.setEmployeeCode("TEMP"); // Temporary
            Employee saved = employeeRepository.save(employee);
            
            saved.setEmployeeCode(String.format("EMP-%06d", saved.getId()));
            saved = employeeRepository.save(saved);

            recordActivity(EntityType.EMPLOYEE, saved.getId(), saved.getFirstName() + " " + saved.getLastName(), 
                    ActivityType.CREATE, "Employee Created", "Created employee profile", Severity.INFO);

            NotificationCreateDto notifDto = new NotificationCreateDto();
            notifDto.setType(NotificationType.SYSTEM);
            notifDto.setTitle("Welcome to HR System");
            notifDto.setMessage("Your employee profile has been created. Employee Code: " + saved.getEmployeeCode());
            notifDto.setUserId(saved.getUserId());
            notifDto.setPriority(NotificationPriority.MEDIUM);
            notificationService.createNotification(notifDto);

            return employeeMapper.toResponse(saved, getManagerName(saved.getReportingManagerId()), getUserRole(saved.getUserId()));
        } catch (EmployeeNotFoundException | DuplicateEmployeeException e) {
            throw e;
        } catch (Exception e) {
            log.error("Error in createEmployee: {}", e.getMessage(), e);
            throw new RuntimeException("Operation failed: " + e.getMessage(), e);
        }
    }

    @Override
    @Transactional
    public EmployeeResponse updateEmployee(Long id, UpdateEmployeeRequest request) {
        try {
            Employee existing = employeeRepository.findByIdAndIsDeletedFalse(id)
                    .orElseThrow(() -> new EmployeeNotFoundException(id));

            String currentRole = SecurityContextHolder.getContext().getAuthentication().getAuthorities().iterator().next().getAuthority();
            String targetRole = getUserRole(existing.getUserId());
            if ("ROLE_HR_MANAGER".equals(currentRole) && "ROLE_ADMIN".equals(targetRole)) {
                throw new RuntimeException("HR Manager cannot modify Admin details");
            }

            EmploymentStatus oldStatus = existing.getEmploymentStatus();
            Long oldManagerId = existing.getReportingManagerId();

            if (employeeRepository.existsByEmailAndIsDeletedFalseAndIdNot(request.getEmail(), id)) {
                throw new DuplicateEmployeeException("Employee already exists with email: " + request.getEmail());
            }

            employeeMapper.updateEntity(existing, request);
            Employee saved = employeeRepository.save(existing);

            recordActivity(EntityType.EMPLOYEE, saved.getId(), saved.getFirstName() + " " + saved.getLastName(), 
                    ActivityType.UPDATE, "Employee Updated", "Updated employee profile", Severity.INFO);

            if (oldStatus != saved.getEmploymentStatus()) {
                NotificationCreateDto notifDto = new NotificationCreateDto();
                notifDto.setType(NotificationType.SYSTEM);
                notifDto.setTitle("Employment Status Updated");
                notifDto.setMessage(saved.getFirstName() + "'s status changed to " + saved.getEmploymentStatus());
                notifDto.setUserId(saved.getUserId());
                notifDto.setPriority(NotificationPriority.MEDIUM);
                notificationService.createNotification(notifDto);
            }

            if (oldManagerId == null && saved.getReportingManagerId() != null || 
                (oldManagerId != null && !oldManagerId.equals(saved.getReportingManagerId()))) {
                NotificationCreateDto notifDto = new NotificationCreateDto();
                notifDto.setType(NotificationType.SYSTEM);
                notifDto.setTitle("Reporting Manager Changed");
                notifDto.setMessage("Your reporting manager has been updated.");
                notifDto.setUserId(saved.getUserId());
                notifDto.setPriority(NotificationPriority.MEDIUM);
                notificationService.createNotification(notifDto);
            }

            return employeeMapper.toResponse(saved, getManagerName(saved.getReportingManagerId()), getUserRole(saved.getUserId()));
        } catch (EmployeeNotFoundException | DuplicateEmployeeException e) {
            throw e;
        } catch (Exception e) {
            log.error("Error in updateEmployee: {}", e.getMessage(), e);
            throw new RuntimeException("Operation failed: " + e.getMessage(), e);
        }
    }

    @Override
    @Transactional
    public void deleteEmployee(Long id) {
        try {
            Employee employee = employeeRepository.findByIdAndIsDeletedFalse(id)
                    .orElseThrow(() -> new EmployeeNotFoundException(id));
            
            String currentRole = SecurityContextHolder.getContext().getAuthentication().getAuthorities().iterator().next().getAuthority();
            String targetRole = getUserRole(employee.getUserId());
            if ("ROLE_HR_MANAGER".equals(currentRole) && "ROLE_ADMIN".equals(targetRole)) {
                throw new RuntimeException("HR Manager cannot delete Admin");
            }

            employee.setDeleted(true);
            employeeRepository.save(employee);

            // Soft-delete linked user account if present
            if (employee.getUserId() != null) {
                userRepository.findById(employee.getUserId()).ifPresent(u -> {
                    u.setDeleted(true);
                    userRepository.save(u);
                });
            }

            // Soft-delete all leave requests for this employee
            try {
                leaveRequestRepository.findByEmployeeIdActive(employee.getId()).forEach(l -> {
                    l.setDeleted(true);
                    leaveRequestRepository.save(l);
                });
            } catch (Exception ex) {
                log.warn("Failed to soft-delete leave requests for employee {}", id, ex);
            }

            recordActivity(EntityType.EMPLOYEE, employee.getId(), employee.getFirstName() + " " + employee.getLastName(), 
                    ActivityType.DELETE, "Employee Deleted", "Soft deleted employee profile and linked user/leave data", Severity.WARNING);
        } catch (EmployeeNotFoundException e) {
            throw e;
        } catch (Exception e) {
            log.error("Error in deleteEmployee: {}", e.getMessage(), e);
            throw new RuntimeException("Operation failed: " + e.getMessage(), e);
        }
    }

    @Override
    public EmployeeResponse getEmployee(Long id) {
        try {
            Employee employee = employeeRepository.findByIdAndIsDeletedFalse(id)
                    .orElseThrow(() -> new EmployeeNotFoundException(id));
            return employeeMapper.toResponse(employee, getManagerName(employee.getReportingManagerId()), getUserRole(employee.getUserId()));
        } catch (EmployeeNotFoundException e) {
            throw e;
        } catch (Exception e) {
            log.error("Error in getEmployee: {}", e.getMessage(), e);
            throw new RuntimeException("Operation failed: " + e.getMessage(), e);
        }
    }

    @Override
    public EmployeeResponse getEmployeeByUserId(Long userId) {
        try {
            Employee employee = employeeRepository.findByUserIdAndIsDeletedFalse(userId)
                    .orElseThrow(() -> new EmployeeNotFoundException("Employee not found for user ID: " + userId));
            return employeeMapper.toResponse(employee, getManagerName(employee.getReportingManagerId()), getUserRole(employee.getUserId()));
        } catch (EmployeeNotFoundException e) {
            throw e;
        } catch (Exception e) {
            log.error("Error in getEmployeeByUserId: {}", e.getMessage(), e);
            throw new RuntimeException("Operation failed: " + e.getMessage(), e);
        }
    }

    @Override
    public PageResponse<EmployeeSummaryResponse> searchEmployees(EmployeeSearchRequest request) {
        try {
            Sort.Direction direction = Sort.Direction.fromString(request.getSortDirection());
            Sort sort = Sort.by(direction, request.getSortBy());
            Pageable pageable = PageRequest.of(request.getPage(), request.getSize(), sort);

            Specification<Employee> spec = EmployeeSpecification.build(request);
            Page<Employee> page = employeeRepository.findAll(spec, pageable);

            List<EmployeeSummaryResponse> content = page.getContent().stream()
                    .map(e -> employeeMapper.toSummaryResponse(e, getManagerName(e.getReportingManagerId()), getUserRole(e.getUserId())))
                    .toList();

            return PageResponse.<EmployeeSummaryResponse>builder()
                    .content(content)
                    .pageNumber(page.getNumber())
                    .pageSize(page.getSize())
                    .totalElements(page.getTotalElements())
                    .totalPages(page.getTotalPages())
                    .isLast(page.isLast())
                    .isFirst(page.isFirst())
                    .hasNext(page.hasNext())
                    .hasPrevious(page.hasPrevious())
                    .build();
        } catch (Exception e) {
            log.error("Error in searchEmployees: {}", e.getMessage(), e);
            throw new RuntimeException("Operation failed: " + e.getMessage(), e);
        }
    }

    @Override
    public HrDashboardStatsResponse getHrDashboardStats() {
        try {
            LocalDate today = LocalDate.now();
            LocalDate thirtyDaysAgo = today.minusDays(30);
            
            java.util.Map<String, Long> deptDist = new java.util.HashMap<>();
            for (Object[] row : employeeRepository.countEmployeesByDepartment()) {
                deptDist.put((String) row[0], (Long) row[1]);
            }

            // Compute dynamic stats from active employees
            List<Employee> activeEmployees = employeeRepository.findAllByIsDeletedFalse();
            
            long upcomingBirthdays = 0;
            long workAnniversaries = 0;
            
            java.util.Map<String, Long> genderDist = new java.util.HashMap<>();
            genderDist.put("Male", 0L);
            genderDist.put("Female", 0L);
            genderDist.put("Other", 0L);
            
            java.util.Map<String, Long> empGrowth = new java.util.TreeMap<>(); // Using TreeMap to sort automatically, though custom sorting by month might be needed if not sequential

            for (Employee emp : activeEmployees) {
                // Gender
                if (emp.getGender() != null) {
                    String g = emp.getGender().trim();
                    if (g.equalsIgnoreCase("Male")) genderDist.put("Male", genderDist.get("Male") + 1);
                    else if (g.equalsIgnoreCase("Female")) genderDist.put("Female", genderDist.get("Female") + 1);
                    else genderDist.put("Other", genderDist.get("Other") + 1);
                }

                // Birthdays (next 14 days ignoring year)
                if (emp.getDateOfBirth() != null) {
                    LocalDate nextBday = emp.getDateOfBirth().withYear(today.getYear());
                    if (nextBday.isBefore(today)) nextBday = nextBday.plusYears(1);
                    if (!nextBday.isAfter(today.plusDays(14))) {
                        upcomingBirthdays++;
                    }
                }

                // Anniversaries (next 30 days ignoring year)
                if (emp.getJoiningDate() != null) {
                    LocalDate nextAnniv = emp.getJoiningDate().withYear(today.getYear());
                    if (nextAnniv.isBefore(today)) nextAnniv = nextAnniv.plusYears(1);
                    if (!nextAnniv.isAfter(today.plusDays(30))) {
                        workAnniversaries++;
                    }

                    // Growth (hired in last 6 months)
                    if (!emp.getJoiningDate().isBefore(today.minusMonths(6))) {
                        String monthKey = emp.getJoiningDate().getMonth().name().substring(0, 3);
                        empGrowth.put(monthKey, empGrowth.getOrDefault(monthKey, 0L) + 1);
                    }
                }
            }

            // Cumulate growth data so it's a running total instead of just newly hired that month
            // Note: Since we want a smooth line of total employees, we can approximate by calculating backward from total
            long currentTotal = activeEmployees.size();
            java.util.Map<String, Long> runningGrowth = new java.util.LinkedHashMap<>();
            for (int i = 5; i >= 0; i--) {
                LocalDate m = today.minusMonths(i);
                String monthKey = m.getMonth().name().substring(0, 3);
                // Approx: assuming very low attrition, just subtract hires from previous months to get past totals
                long hiresInMonthsAfter = 0;
                for (int j = i - 1; j >= 0; j--) {
                    String k = today.minusMonths(j).getMonth().name().substring(0, 3);
                    hiresInMonthsAfter += empGrowth.getOrDefault(k, 0L);
                }
                runningGrowth.put(monthKey, currentTotal - hiresInMonthsAfter);
            }
            
            long leavesToday = leaveRequestRepository.countOnLeaveToday(today, LeaveStatus.APPROVED);
            
            return HrDashboardStatsResponse.builder()
                    .totalEmployees(currentTotal)
                    .totalDepartments(employeeRepository.countDistinctDepartments())
                    .onProbation(employeeRepository.countByIsDeletedFalseAndEmploymentStatus(EmploymentStatus.PROBATION))
                    .onNoticePeriod(employeeRepository.countByIsDeletedFalseAndEmploymentStatus(EmploymentStatus.NOTICE_PERIOD))
                    .active(employeeRepository.countByIsDeletedFalseAndEmploymentStatus(EmploymentStatus.ACTIVE))
                    .terminated(employeeRepository.countByIsDeletedFalseAndEmploymentStatus(EmploymentStatus.TERMINATED))
                    .resigned(employeeRepository.countByIsDeletedFalseAndEmploymentStatus(EmploymentStatus.RESIGNED))
                    .newJoinersLast30Days(employeeRepository.countNewJoiners(thirtyDaysAgo))
                    .departmentDistribution(deptDist)
                    .upcomingBirthdays(upcomingBirthdays)
                    .workAnniversaries(workAnniversaries)
                    .employeesOnLeaveToday(leavesToday)
                    .genderDistribution(genderDist)
                    .employeeGrowth(runningGrowth)
                    .build();
        } catch (Exception e) {
            log.error("Error in getHrDashboardStats: {}", e.getMessage(), e);
            throw new RuntimeException("Operation failed: " + e.getMessage(), e);
        }
    }

    private String getManagerName(Long managerId) {
        if (managerId == null) return null;
        return employeeRepository.findByIdAndIsDeletedFalse(managerId)
                .map(m -> m.getFirstName() + " " + m.getLastName())
                .orElse(null);
    }
    
    private String getUserRole(Long userId) {
        if (userId == null) return null;
        return userRepository.findById(userId)
                .map(u -> u.getRole().name())
                .orElse(null);
    }

    private void recordActivity(EntityType entityType, Long entityId, String entityName, ActivityType type, String title, String description, Severity severity) {
        try {
            String currentUserEmail = SecurityContextHolder.getContext().getAuthentication().getName();
            User user = userRepository.findByEmail(currentUserEmail).orElse(null);
            
            RecordActivityRequest req = RecordActivityRequest.builder()
                    .entityType(entityType)
                    .entityId(entityId)
                    .entityName(entityName)
                    .activityType(type)
                    .title(title)
                    .description(description)
                    .performedByUserId(user != null ? user.getId() : 1L)
                    .performedByUserName(user != null ? user.getFirstName() + " " + user.getLastName() : "System")
                    .severity(severity)
                    .build();
            activityService.recordActivity(req);
        } catch (Exception e) {
            log.warn("Failed to record activity: {}", e.getMessage());
        }
    }
}
