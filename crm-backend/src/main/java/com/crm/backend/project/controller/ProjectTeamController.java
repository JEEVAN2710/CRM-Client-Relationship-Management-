package com.crm.backend.project.controller;

import com.crm.backend.common.ApiResponse;
import com.crm.backend.project.dto.TeamMemberRequestDto;
import com.crm.backend.project.dto.TeamMemberResponseDto;
import com.crm.backend.project.dto.TeamStatsDto;
import com.crm.backend.project.service.ProjectTeamService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Slf4j
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/projects")
@Tag(name = "Project Team Management", description = "Manage project team members")
public class ProjectTeamController {

    private final ProjectTeamService teamService;

    @Operation(summary = "Add a team member to a project")
    @PostMapping("/{projectId}/team")
    public ResponseEntity<ApiResponse<TeamMemberResponseDto>> addMember(
            @PathVariable Long projectId,
            @Valid @RequestBody TeamMemberRequestDto request) {
        log.info("Adding member to project {}", projectId);
        TeamMemberResponseDto result = teamService.addMember(projectId, request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Member added successfully", result));
    }

    @Operation(summary = "Update a team member (role, allocation)")
    @PutMapping("/{projectId}/team/{memberId}")
    public ResponseEntity<ApiResponse<TeamMemberResponseDto>> updateMember(
            @PathVariable Long projectId,
            @PathVariable Long memberId,
            @Valid @RequestBody TeamMemberRequestDto request) {
        log.info("Updating member {} in project {}", memberId, projectId);
        TeamMemberResponseDto result = teamService.updateMember(projectId, memberId, request);
        return ResponseEntity.ok(ApiResponse.success("Member updated successfully", result));
    }

    @Operation(summary = "Remove a team member from project (soft delete)")
    @DeleteMapping("/{projectId}/team/{memberId}")
    public ResponseEntity<ApiResponse<Void>> removeMember(
            @PathVariable Long projectId,
            @PathVariable Long memberId) {
        log.info("Removing member {} from project {}", memberId, projectId);
        teamService.removeMember(projectId, memberId);
        return ResponseEntity.ok(ApiResponse.success("Member removed successfully", null));
    }

    @Operation(summary = "Deactivate a team member")
    @PatchMapping("/{projectId}/team/{memberId}/deactivate")
    public ResponseEntity<ApiResponse<Void>> deactivateMember(
            @PathVariable Long projectId,
            @PathVariable Long memberId) {
        log.info("Deactivating member {} in project {}", memberId, projectId);
        teamService.deactivateMember(projectId, memberId);
        return ResponseEntity.ok(ApiResponse.success("Member deactivated", null));
    }

    @Operation(summary = "Reactivate a team member")
    @PatchMapping("/{projectId}/team/{memberId}/reactivate")
    public ResponseEntity<ApiResponse<Void>> reactivateMember(
            @PathVariable Long projectId,
            @PathVariable Long memberId) {
        log.info("Reactivating member {} in project {}", memberId, projectId);
        teamService.reactivateMember(projectId, memberId);
        return ResponseEntity.ok(ApiResponse.success("Member reactivated", null));
    }

    @Operation(summary = "Search team members for a project")
    @GetMapping("/{projectId}/team")
    public ResponseEntity<ApiResponse<Page<TeamMemberResponseDto>>> searchTeamMembers(
            @PathVariable Long projectId,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String department,
            @RequestParam(required = false) String role,
            @RequestParam(required = false) Boolean active,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {

        Page<TeamMemberResponseDto> result = teamService.searchTeamMembers(
                projectId, search, department, role, active,
                PageRequest.of(page, size, Sort.by("createdAt").descending()));
        return ResponseEntity.ok(ApiResponse.success(result));
    }

    @Operation(summary = "Get team stats for a project")
    @GetMapping("/{projectId}/team/stats")
    public ResponseEntity<ApiResponse<TeamStatsDto>> getTeamStats(@PathVariable Long projectId) {
        return ResponseEntity.ok(ApiResponse.success(teamService.getTeamStats(projectId)));
    }

    @Operation(summary = "Get all projects for an employee (Employee Profile tab)")
    @GetMapping("/team/by-employee/{employeeId}")
    public ResponseEntity<ApiResponse<List<TeamMemberResponseDto>>> getProjectsByEmployee(
            @PathVariable Long employeeId) {
        return ResponseEntity.ok(ApiResponse.success(teamService.getProjectsByEmployee(employeeId)));
    }
}
