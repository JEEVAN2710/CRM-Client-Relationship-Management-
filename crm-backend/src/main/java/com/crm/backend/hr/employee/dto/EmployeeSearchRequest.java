package com.crm.backend.hr.employee.dto;

import com.crm.backend.hr.employee.enums.EmploymentStatus;
import com.crm.backend.hr.employee.enums.EmploymentType;
import lombok.Data;
import java.time.LocalDate;

@Data
public class EmployeeSearchRequest {
    private String keyword;           // search across code, name
    private String employeeCode;
    private String department;
    private String designation;
    private Long reportingManagerId;
    private EmploymentStatus employmentStatus;
    private EmploymentType employmentType;
    private LocalDate joiningDateFrom;
    private LocalDate joiningDateTo;
    private int page = 0;
    private int size = 20;
    private String sortBy = "createdAt";
    private String sortDirection = "DESC";
}
