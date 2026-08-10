package com.crm.backend.project.issue.dto;

import com.crm.backend.project.issue.entity.enums.*;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
public class ProjectIssueResponseDto {
    private Long id;
    private String issueCode;
    private Long projectId;
    private String projectName;
    private Long sprintId;
    private Long taskId;
    private Long milestoneId;
    private Long reporterId;
    private String reporterName;
    private Long assigneeId;
    private String assigneeName;
    private String title;
    private String description;
    private IssueType issueType;
    private IssuePriority priority;
    private IssueSeverity severity;
    private IssueStatus status;
    private String environment;
    private String browser;
    private String operatingSystem;
    private String stepsToReproduce;
    private String expectedResult;
    private String actualResult;
    private String affectedVersion;
    private String fixedVersion;
    private Integer storyPoints;
    private LocalDate dueDate;
    private LocalDateTime resolvedAt;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
