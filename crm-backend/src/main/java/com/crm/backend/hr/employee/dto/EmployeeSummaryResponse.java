package com.crm.backend.hr.employee.dto;

import com.crm.backend.hr.employee.enums.EmploymentStatus;
import com.crm.backend.hr.employee.enums.EmploymentType;
import lombok.Data;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
public class EmployeeSummaryResponse {
    private Long id;
    private String employeeCode;
    private String fullName;
    private String firstName;
    private String lastName;
    private String email;
    private String department;
    private String designation;
    private String role;
    private String reportingManagerName;
    private EmploymentType employmentType;
    private EmploymentStatus employmentStatus;
    private LocalDate joiningDate;
    private String profilePhoto;
    private LocalDateTime createdAt;
}
