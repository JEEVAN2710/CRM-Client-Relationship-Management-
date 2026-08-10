package com.crm.backend.hr.leave.service;

import com.crm.backend.hr.employee.entity.Employee;
import com.crm.backend.hr.employee.enums.EmploymentType;
import com.crm.backend.hr.employee.repository.EmployeeRepository;
import com.crm.backend.hr.leave.entity.LeaveBalance;
import com.crm.backend.hr.leave.entity.LeaveRequest;
import com.crm.backend.hr.leave.enums.LeaveStatus;
import com.crm.backend.hr.leave.repository.LeaveBalanceRepository;
import com.crm.backend.hr.leave.repository.LeaveRequestRepository;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class LeaveBalanceService {

    private final LeaveBalanceRepository leaveBalanceRepository;
    private final EmployeeRepository employeeRepository;
    private final LeaveRequestRepository leaveRequestRepository;

    @Scheduled(cron = "0 0 0 1 * ?")
    @Transactional
    public void addMonthlyLeaveBalances() {
        log.info("Starting monthly leave balance addition job.");
        int currentYear = LocalDate.now().getYear();
        List<Employee> fullTimeEmployees = employeeRepository.findAll().stream()
                .filter(e -> EmploymentType.FULL_TIME.equals(e.getEmploymentType()) && e.isDeleted() == false)
                .toList();

        for (Employee employee : fullTimeEmployees) {
            LeaveBalance balance = leaveBalanceRepository.findByEmployeeIdAndYear(employee.getId(), currentYear)
                    .orElseGet(() -> {
                        LeaveBalance newBalance = new LeaveBalance();
                        newBalance.setEmployee(employee);
                        newBalance.setYear(currentYear);
                        newBalance.setPaidLeaveBalance(BigDecimal.ZERO);
                        newBalance.setUnpaidLeaveTaken(BigDecimal.ZERO);
                        return newBalance;
                    });

            balance.setPaidLeaveBalance(balance.getPaidLeaveBalance().add(new BigDecimal("1.75")));
            leaveBalanceRepository.save(balance);
        }
        log.info("Completed monthly leave balance addition job.");
    }

    @Transactional
    public LeaveBalance getBalanceForEmployee(Long employeeId, int year) {
        BigDecimal baseBalance = new BigDecimal("1.75");
        
        List<LeaveRequest> userRequests = leaveRequestRepository.findByEmployeeId(employeeId);
        BigDecimal leaveDaysTaken = userRequests.stream()
                .filter(r -> r.getStatus() != LeaveStatus.REJECTED && r.getStatus() != LeaveStatus.CANCELLED)
                .map(LeaveRequest::getTotalDays)
                .filter(d -> d != null)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal currentBalance = baseBalance.subtract(leaveDaysTaken);
        if (currentBalance.compareTo(BigDecimal.ZERO) < 0) {
            currentBalance = BigDecimal.ZERO;
        }

        LeaveBalance balance = leaveBalanceRepository.findByEmployeeIdAndYear(employeeId, year).orElse(null);

        if (balance == null) {
            Employee employee = employeeRepository.findById(employeeId).orElse(null);
            if (employee == null) return null;

            balance = new LeaveBalance();
            balance.setEmployee(employee);
            balance.setYear(year);
            balance.setPaidLeaveBalance(currentBalance);
            balance.setUnpaidLeaveTaken(BigDecimal.ZERO);
            return leaveBalanceRepository.save(balance);
        }

        balance.setPaidLeaveBalance(currentBalance);
        return leaveBalanceRepository.save(balance);
    }
}
