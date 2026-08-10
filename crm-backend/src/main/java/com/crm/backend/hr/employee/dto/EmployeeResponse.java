package com.crm.backend.hr.employee.dto;

import com.crm.backend.hr.employee.enums.EmploymentStatus;
import com.crm.backend.hr.employee.enums.EmploymentType;
import lombok.Data;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
public class EmployeeResponse {
    private Long id;
    private String employeeCode;
    private Long userId;
    private String firstName;
    private String lastName;
    private String fullName;
    private String email;
    private String phone;
    private String department;
    private String designation;
    private String role;
    private Long reportingManagerId;
    private String reportingManagerName;
    private EmploymentType employmentType;
    private LocalDate joiningDate;
    private EmploymentStatus employmentStatus;
    private LocalDate dateOfBirth;
    private String gender;
    private String bloodGroup;
    private String emergencyContactName;
    private String emergencyContactPhone;
    private String address;
    private String city;
    private String state;
    private String country;
    private String postalCode;
    private String profilePhoto;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private String createdBy;
}
