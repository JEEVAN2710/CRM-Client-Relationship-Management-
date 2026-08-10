package com.crm.backend.hr.employee.service;

import com.crm.backend.common.PageResponse;
import com.crm.backend.hr.employee.dto.*;

public interface EmployeeService {
    EmployeeResponse createEmployee(CreateEmployeeRequest request);
    EmployeeResponse updateEmployee(Long id, UpdateEmployeeRequest request);
    void deleteEmployee(Long id);
    EmployeeResponse getEmployee(Long id);
    EmployeeResponse getEmployeeByUserId(Long userId);
    PageResponse<EmployeeSummaryResponse> searchEmployees(EmployeeSearchRequest request);
    HrDashboardStatsResponse getHrDashboardStats();
}
