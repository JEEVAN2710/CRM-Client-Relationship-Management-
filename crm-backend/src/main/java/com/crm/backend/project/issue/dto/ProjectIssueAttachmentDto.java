package com.crm.backend.project.issue.dto;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class ProjectIssueAttachmentDto {
    private Long id;
    private Long issueId;
    private Long uploaderId;
    private String uploaderName;
    private String fileName;
    private String fileUrl;
    private Long fileSize;
    private String fileType;
    private LocalDateTime createdAt;
}
