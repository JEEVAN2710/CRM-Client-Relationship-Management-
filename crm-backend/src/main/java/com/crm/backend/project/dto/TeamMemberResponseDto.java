package com.crm.backend.project.dto;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Builder
public class TeamMemberResponseDto {

    private Long id;

    // Employee info
    private Long employeeId;
    private String employeeCode;
    private String firstName;
    private String lastName;
    private String fullName;
    private String email;
    private String phone;
    private String department;
    private String designation;
    private String profilePhoto;
    private String employmentStatus;

    // Project team info
    private Long projectId;
    private String projectCode;
    private String projectName;
    private String projectRole;
    private String projectRoleLabel;
    private Integer allocationPercentage;
    private LocalDate joinedDate;
    private LocalDate leftDate;
    private boolean active;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
