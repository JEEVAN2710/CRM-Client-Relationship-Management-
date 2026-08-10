package com.crm.backend.project.issue.controller;

import com.crm.backend.project.issue.dto.*;
import com.crm.backend.project.issue.entity.enums.*;
import com.crm.backend.project.issue.service.ProjectIssueService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/projects/{projectId}/issues")
@RequiredArgsConstructor
public class ProjectIssueController {

    private final ProjectIssueService issueService;

    @PostMapping
    public ResponseEntity<ProjectIssueResponseDto> createIssue(
            @PathVariable Long projectId,
            @RequestBody ProjectIssueRequestDto request,
            @RequestParam Long creatorId) { // normally from security context
        return ResponseEntity.ok(issueService.createIssue(projectId, request, creatorId));
    }

    @PutMapping("/{issueId}")
    public ResponseEntity<ProjectIssueResponseDto> updateIssue(
            @PathVariable Long projectId,
            @PathVariable Long issueId,
            @RequestBody ProjectIssueRequestDto request) {
        return ResponseEntity.ok(issueService.updateIssue(issueId, request));
    }

    @GetMapping("/{issueId}")
    public ResponseEntity<ProjectIssueResponseDto> getIssue(
            @PathVariable Long projectId,
            @PathVariable Long issueId) {
        return ResponseEntity.ok(issueService.getIssue(issueId));
    }

    @GetMapping
    public ResponseEntity<Page<ProjectIssueResponseDto>> searchIssues(
            @PathVariable Long projectId,
            @RequestParam(required = false) String title,
            @RequestParam(required = false) String issueCode,
            @RequestParam(required = false) IssueStatus status,
            @RequestParam(required = false) IssuePriority priority,
            Pageable pageable) {
        return ResponseEntity.ok(issueService.searchIssues(projectId, title, issueCode, status, priority, pageable));
    }

    @PostMapping("/{issueId}/comments")
    public ResponseEntity<ProjectIssueCommentDto> addComment(
            @PathVariable Long projectId,
            @PathVariable Long issueId,
            @RequestParam String commentText,
            @RequestParam Long userId) { // normally from security context
        return ResponseEntity.ok(issueService.addComment(issueId, commentText, userId));
    }

    @PostMapping("/{issueId}/attachments")
    public ResponseEntity<ProjectIssueAttachmentDto> addAttachment(
            @PathVariable Long projectId,
            @PathVariable Long issueId,
            @RequestBody ProjectIssueAttachmentDto request,
            @RequestParam Long uploaderId) { // normally from security context
        return ResponseEntity.ok(issueService.addAttachment(issueId, request, uploaderId));
    }

    @PatchMapping("/{issueId}/status")
    public ResponseEntity<Void> updateStatus(
            @PathVariable Long projectId,
            @PathVariable Long issueId,
            @RequestParam IssueStatus status) {
        issueService.updateStatus(issueId, status);
        return ResponseEntity.ok().build();
    }
}
