package com.crm.backend.hr.employee.controller;

import com.crm.backend.auth.entity.User;
import com.crm.backend.auth.repository.UserRepository;
import com.crm.backend.common.ApiResponse;
import com.crm.backend.common.PageResponse;
import com.crm.backend.hr.employee.dto.*;
import com.crm.backend.hr.employee.service.EmployeeService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/hr")
@RequiredArgsConstructor
@Tag(name = "HR - Employee Management", description = "HR workspace employee management endpoints")
public class EmployeeController {

    private final EmployeeService employeeService;
    private final UserRepository userRepository;

    @PostMapping("/employees")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR_MANAGER')")
    @Operation(summary = "Create Employee", description = "Creates a new employee")
    public ResponseEntity<ApiResponse<EmployeeResponse>> createEmployee(@Valid @RequestBody CreateEmployeeRequest request) {
        EmployeeResponse response = employeeService.createEmployee(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Employee created successfully", response));
    }

    @PutMapping("/employees/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR_MANAGER')")
    @Operation(summary = "Update Employee", description = "Updates an existing employee")
    public ResponseEntity<ApiResponse<EmployeeResponse>> updateEmployee(@PathVariable Long id, @Valid @RequestBody UpdateEmployeeRequest request) {
        EmployeeResponse response = employeeService.updateEmployee(id, request);
        return ResponseEntity.ok(ApiResponse.success("Employee updated successfully", response));
    }

    @DeleteMapping("/employees/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR_MANAGER')")
    @Operation(summary = "Delete Employee", description = "Soft deletes an employee")
    public ResponseEntity<ApiResponse<Void>> deleteEmployee(@PathVariable Long id) {
        employeeService.deleteEmployee(id);
        return ResponseEntity.status(HttpStatus.NO_CONTENT)
                .body(ApiResponse.success("Employee deleted successfully", null));
    }

    @GetMapping("/employees/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR_MANAGER', 'HR_EXECUTIVE', 'CRM_MANAGER', 'SALES', 'SUPPORT')")
    @Operation(summary = "Get Employee by ID", description = "Retrieves an employee by ID")
    public ResponseEntity<ApiResponse<EmployeeResponse>> getEmployee(@PathVariable Long id) {
        EmployeeResponse response = employeeService.getEmployee(id);
        return ResponseEntity.ok(ApiResponse.success("Employee retrieved successfully", response));
    }

    @GetMapping("/employees/me")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR_MANAGER', 'HR_EXECUTIVE', 'CRM_MANAGER', 'SALES', 'SUPPORT')")
    @Operation(summary = "Get My Profile", description = "Retrieves the employee profile of the currently logged-in user")
    public ResponseEntity<ApiResponse<EmployeeResponse>> getMyProfile() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Current user not found"));
        EmployeeResponse response = employeeService.getEmployeeByUserId(user.getId());
        return ResponseEntity.ok(ApiResponse.success("My profile retrieved successfully", response));
    }

    @PostMapping("/employees/search")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR_MANAGER', 'HR_EXECUTIVE', 'CRM_MANAGER', 'SALES', 'SUPPORT')")
    @Operation(summary = "Search Employees", description = "Searches employees with dynamic filters")
    public ResponseEntity<ApiResponse<PageResponse<EmployeeSummaryResponse>>> searchEmployees(@RequestBody EmployeeSearchRequest request) {
        PageResponse<EmployeeSummaryResponse> response = employeeService.searchEmployees(request);
        return ResponseEntity.ok(ApiResponse.success("Employees retrieved successfully", response));
    }

    @GetMapping("/dashboard")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR_MANAGER', 'HR_EXECUTIVE', 'CRM_MANAGER', 'SALES', 'SUPPORT')")
    @Operation(summary = "HR Dashboard Stats", description = "Retrieves HR dashboard statistics")
    public ResponseEntity<ApiResponse<HrDashboardStatsResponse>> hrDashboard() {
        HrDashboardStatsResponse response = employeeService.getHrDashboardStats();
        return ResponseEntity.ok(ApiResponse.success("Dashboard stats retrieved successfully", response));
    }
}
