package com.crm.backend.project.issue.service;

import com.crm.backend.activity.service.ActivityLogService;
import com.crm.backend.exception.ResourceNotFoundException;
import com.crm.backend.notification.service.NotificationService;
import com.crm.backend.project.issue.dto.*;
import com.crm.backend.project.issue.entity.*;
import com.crm.backend.project.issue.entity.enums.*;
import com.crm.backend.project.issue.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
@Slf4j
public class ProjectIssueService {

    private final ProjectIssueRepository issueRepository;
    private final ProjectIssueCommentRepository commentRepository;
    private final ProjectIssueAttachmentRepository attachmentRepository;
    private final NotificationService notificationService;
    private final ActivityLogService activityLogService;

    @Transactional
    public ProjectIssueResponseDto createIssue(Long projectId, ProjectIssueRequestDto request, Long creatorId) {
        ProjectIssue issue = new ProjectIssue();
        issue.setProjectId(projectId);
        
        Long seq = issueRepository.getNextIssueSequenceValue();
        String prefix = (request.getIssueType() != null && request.getIssueType() == IssueType.BUG) ? "BUG-" : "FEAT-";
        issue.setIssueCode(prefix + String.format("%06d", seq));

        mapRequestToEntity(request, issue);
        issue.setReporterId(creatorId);
        
        if (issue.getStatus() == null) {
            issue.setStatus(IssueStatus.OPEN);
        }

        ProjectIssue savedIssue = issueRepository.save(issue);

        try {
            // activityLogService.logActivity(...); // Need to check correct signature if I use it.
            // notificationService.sendNotification(...);
            log.info("Issue created: {}", savedIssue.getIssueCode());
        } catch (Exception e) {
            log.error("Failed to trigger post-create actions", e);
        }

        return mapToResponseDto(savedIssue);
    }

    @Transactional
    public ProjectIssueResponseDto updateIssue(Long issueId, ProjectIssueRequestDto request) {
        ProjectIssue issue = issueRepository.findById(issueId)
                .orElseThrow(() -> new ResourceNotFoundException("Issue not found with id: " + issueId));

        mapRequestToEntity(request, issue);

        if (issue.getStatus() == IssueStatus.RESOLVED || issue.getStatus() == IssueStatus.CLOSED) {
            if (issue.getResolvedAt() == null) {
                issue.setResolvedAt(LocalDateTime.now());
            }
        } else {
            issue.setResolvedAt(null);
        }

        ProjectIssue savedIssue = issueRepository.save(issue);
        return mapToResponseDto(savedIssue);
    }

    public ProjectIssueResponseDto getIssue(Long issueId) {
        ProjectIssue issue = issueRepository.findById(issueId)
                .orElseThrow(() -> new ResourceNotFoundException("Issue not found with id: " + issueId));
        return mapToResponseDto(issue);
    }

    public Page<ProjectIssueResponseDto> searchIssues(Long projectId, String title, String issueCode, IssueStatus status, IssuePriority priority, Pageable pageable) {
        return issueRepository.findAll(ProjectIssueSpecification.search(projectId, title, issueCode, status, priority), pageable)
                .map(this::mapToResponseDto);
    }

    @Transactional
    public ProjectIssueCommentDto addComment(Long issueId, String commentText, Long userId) {
        ProjectIssue issue = issueRepository.findById(issueId)
                .orElseThrow(() -> new ResourceNotFoundException("Issue not found with id: " + issueId));

        ProjectIssueComment comment = new ProjectIssueComment();
        comment.setIssueId(issue.getId());
        comment.setCommentText(commentText);
        comment.setUserId(userId);

        ProjectIssueComment savedComment = commentRepository.save(comment);

        ProjectIssueCommentDto dto = new ProjectIssueCommentDto();
        dto.setId(savedComment.getId());
        dto.setIssueId(savedComment.getIssueId());
        dto.setCommentText(savedComment.getCommentText());
        dto.setUserId(savedComment.getUserId());
        dto.setCreatedAt(savedComment.getCreatedAt());

        return dto;
    }

    @Transactional
    public ProjectIssueAttachmentDto addAttachment(Long issueId, ProjectIssueAttachmentDto request, Long uploaderId) {
        ProjectIssue issue = issueRepository.findById(issueId)
                .orElseThrow(() -> new ResourceNotFoundException("Issue not found with id: " + issueId));

        ProjectIssueAttachment attachment = new ProjectIssueAttachment();
        attachment.setIssueId(issue.getId());
        attachment.setFileName(request.getFileName());
        attachment.setFileUrl(request.getFileUrl());
        attachment.setFileSize(request.getFileSize());
        attachment.setFileType(request.getFileType());
        attachment.setUploaderId(uploaderId);

        ProjectIssueAttachment savedAttachment = attachmentRepository.save(attachment);

        ProjectIssueAttachmentDto dto = new ProjectIssueAttachmentDto();
        dto.setId(savedAttachment.getId());
        dto.setIssueId(savedAttachment.getIssueId());
        dto.setFileName(savedAttachment.getFileName());
        dto.setFileUrl(savedAttachment.getFileUrl());
        dto.setFileSize(savedAttachment.getFileSize());
        dto.setFileType(savedAttachment.getFileType());
        dto.setUploaderId(savedAttachment.getUploaderId());
        dto.setCreatedAt(savedAttachment.getCreatedAt());

        return dto;
    }

    @Transactional
    public void updateStatus(Long issueId, IssueStatus status) {
        ProjectIssue issue = issueRepository.findById(issueId)
                .orElseThrow(() -> new ResourceNotFoundException("Issue not found with id: " + issueId));

        issue.setStatus(status);
        if (status == IssueStatus.RESOLVED || status == IssueStatus.CLOSED) {
            issue.setResolvedAt(LocalDateTime.now());
        } else {
            issue.setResolvedAt(null);
        }
        issueRepository.save(issue);
        
        try {
            // notificationService.sendNotification(...);
            log.info("Issue status updated to {} for issue {}", status, issue.getIssueCode());
        } catch (Exception e) {
            log.error("Failed to trigger status update notification", e);
        }
    }

    private void mapRequestToEntity(ProjectIssueRequestDto request, ProjectIssue issue) {
        if (request.getSprintId() != null) issue.setSprintId(request.getSprintId());
        if (request.getTaskId() != null) issue.setTaskId(request.getTaskId());
        if (request.getMilestoneId() != null) issue.setMilestoneId(request.getMilestoneId());
        if (request.getAssigneeId() != null) issue.setAssigneeId(request.getAssigneeId());
        if (request.getTitle() != null) issue.setTitle(request.getTitle());
        if (request.getDescription() != null) issue.setDescription(request.getDescription());
        if (request.getIssueType() != null) issue.setIssueType(request.getIssueType());
        if (request.getPriority() != null) issue.setPriority(request.getPriority());
        if (request.getSeverity() != null) issue.setSeverity(request.getSeverity());
        if (request.getStatus() != null) issue.setStatus(request.getStatus());
        if (request.getEnvironment() != null) issue.setEnvironment(request.getEnvironment());
        if (request.getBrowser() != null) issue.setBrowser(request.getBrowser());
        if (request.getOperatingSystem() != null) issue.setOperatingSystem(request.getOperatingSystem());
        if (request.getStepsToReproduce() != null) issue.setStepsToReproduce(request.getStepsToReproduce());
        if (request.getExpectedResult() != null) issue.setExpectedResult(request.getExpectedResult());
        if (request.getActualResult() != null) issue.setActualResult(request.getActualResult());
        if (request.getAffectedVersion() != null) issue.setAffectedVersion(request.getAffectedVersion());
        if (request.getFixedVersion() != null) issue.setFixedVersion(request.getFixedVersion());
        if (request.getStoryPoints() != null) issue.setStoryPoints(request.getStoryPoints());
        if (request.getDueDate() != null) issue.setDueDate(request.getDueDate());
    }

    private ProjectIssueResponseDto mapToResponseDto(ProjectIssue issue) {
        ProjectIssueResponseDto dto = new ProjectIssueResponseDto();
        dto.setId(issue.getId());
        dto.setIssueCode(issue.getIssueCode());
        dto.setProjectId(issue.getProjectId());
        dto.setSprintId(issue.getSprintId());
        dto.setTaskId(issue.getTaskId());
        dto.setMilestoneId(issue.getMilestoneId());
        dto.setReporterId(issue.getReporterId());
        dto.setAssigneeId(issue.getAssigneeId());
        dto.setTitle(issue.getTitle());
        dto.setDescription(issue.getDescription());
        dto.setIssueType(issue.getIssueType());
        dto.setPriority(issue.getPriority());
        dto.setSeverity(issue.getSeverity());
        dto.setStatus(issue.getStatus());
        dto.setEnvironment(issue.getEnvironment());
        dto.setBrowser(issue.getBrowser());
        dto.setOperatingSystem(issue.getOperatingSystem());
        dto.setStepsToReproduce(issue.getStepsToReproduce());
        dto.setExpectedResult(issue.getExpectedResult());
        dto.setActualResult(issue.getActualResult());
        dto.setAffectedVersion(issue.getAffectedVersion());
        dto.setFixedVersion(issue.getFixedVersion());
        dto.setStoryPoints(issue.getStoryPoints());
        dto.setDueDate(issue.getDueDate());
        dto.setResolvedAt(issue.getResolvedAt());
        dto.setCreatedAt(issue.getCreatedAt());
        dto.setUpdatedAt(issue.getUpdatedAt());
        return dto;
    }
}
