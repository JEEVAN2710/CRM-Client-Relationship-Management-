package com.crm.backend.hr.leave.controller;

import com.crm.backend.hr.leave.dto.LeaveApprovalDto;
import com.crm.backend.hr.leave.dto.LeaveRequestDto;
import com.crm.backend.hr.leave.entity.LeaveBalance;
import com.crm.backend.hr.leave.entity.LeaveRequest;
import com.crm.backend.hr.leave.service.LeaveBalanceService;
import com.crm.backend.hr.leave.service.LeaveRequestService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.access.prepost.PreAuthorize;

import java.time.LocalDate;
import java.util.List;

import org.springframework.security.core.context.SecurityContextHolder;
import com.crm.backend.auth.repository.UserRepository;
import com.crm.backend.hr.employee.repository.EmployeeRepository;
import com.crm.backend.auth.entity.User;
import com.crm.backend.hr.employee.entity.Employee;

@RestController
@RequestMapping("/api/hr/leave")
@RequiredArgsConstructor
public class LeaveController {

    private final LeaveRequestService leaveRequestService;
    private final LeaveBalanceService leaveBalanceService;
    private final UserRepository userRepository;
    private final EmployeeRepository employeeRepository;

    private Long getCurrentEmployeeId() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        Long userId = userRepository.findByEmail(email).map(User::getId).orElseThrow(() -> new RuntimeException("User not found"));
        return employeeRepository.findByUserIdAndIsDeletedFalse(userId).map(Employee::getId).orElseThrow(() -> new RuntimeException("Employee profile not found"));
    }

    @GetMapping("/balance")
    public ResponseEntity<LeaveBalance> getMyBalance(@RequestParam(required = false) Integer year) {
        Long employeeId = getCurrentEmployeeId();
        if (year == null) {
            year = LocalDate.now().getYear();
        }
        return ResponseEntity.ok(leaveBalanceService.getBalanceForEmployee(employeeId, year));
    }

    @PostMapping("/apply")
    public ResponseEntity<LeaveRequest> applyForLeave(@RequestBody LeaveRequestDto requestDto) {
        Long employeeId = getCurrentEmployeeId();
        return ResponseEntity.ok(leaveRequestService.applyForLeave(employeeId, requestDto));
    }

    @GetMapping("/my-requests")
    public ResponseEntity<List<LeaveRequest>> getMyRequests() {
        Long employeeId = getCurrentEmployeeId();
        return ResponseEntity.ok(leaveRequestService.getRequestsForEmployee(employeeId));
    }

    @GetMapping("/team-requests")
    public ResponseEntity<List<LeaveRequest>> getTeamRequests() {
        Long managerId = getCurrentEmployeeId();
        return ResponseEntity.ok(leaveRequestService.getRequestsForManager(managerId));
    }

    @PostMapping("/{id}/manager-approve")
    public ResponseEntity<LeaveRequest> managerApprove(@PathVariable Long id, @RequestBody LeaveApprovalDto approvalDto) {
        Long managerId = getCurrentEmployeeId();
        return ResponseEntity.ok(leaveRequestService.managerApprove(id, managerId, approvalDto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteLeaveRequest(@PathVariable Long id) {
        Long employeeId = getCurrentEmployeeId();
        leaveRequestService.deleteLeaveRequest(id, employeeId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/all-requests")
    public ResponseEntity<List<LeaveRequest>> getAllRequests() {
        return ResponseEntity.ok(leaveRequestService.getAllRequests());
    }

    @GetMapping("/fix")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR_MANAGER', 'CRM_MANAGER', 'SALES', 'SUPPORT')")
    public ResponseEntity<String> fixStrandedLeaves() {
        leaveRequestService.fixStrandedLeaves();
        return ResponseEntity.ok("Fixed stranded leave requests");
    }

    @PostMapping("/{id}/hr-approve")
    public ResponseEntity<LeaveRequest> hrApprove(@PathVariable Long id, @RequestBody LeaveApprovalDto approvalDto) {
        Long hrId = getCurrentEmployeeId();
        return ResponseEntity.ok(leaveRequestService.hrApprove(id, hrId, approvalDto));
    }
}

