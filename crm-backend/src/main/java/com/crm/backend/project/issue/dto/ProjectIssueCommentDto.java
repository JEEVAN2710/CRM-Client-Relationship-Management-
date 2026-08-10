package com.crm.backend.project.issue.dto;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class ProjectIssueCommentDto {
    private Long id;
    private Long issueId;
    private Long userId;
    private String userName;
    private String commentText;
    private LocalDateTime createdAt;
}
