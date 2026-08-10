package com.crm.backend.project.controller;

import com.crm.backend.common.ApiResponse;
import com.crm.backend.project.dto.MilestoneRequestDto;
import com.crm.backend.project.dto.MilestoneResponseDto;
import com.crm.backend.project.dto.MilestoneStatsDto;
import com.crm.backend.project.service.MilestoneService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@Slf4j
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/projects")
@Tag(name = "Project Milestone Management")
public class MilestoneController {

    private final MilestoneService milestoneService;

    @Operation(summary = "Create milestone")
    @PostMapping("/{projectId}/milestones")
    public ResponseEntity<ApiResponse<MilestoneResponseDto>> createMilestone(
            @PathVariable Long projectId,
            @Valid @RequestBody MilestoneRequestDto request) {
        log.info("Creating milestone for project {}", projectId);
        MilestoneResponseDto result = milestoneService.createMilestone(projectId, request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Milestone created successfully", result));
    }

    @Operation(summary = "Update milestone")
    @PutMapping("/{projectId}/milestones/{milestoneId}")
    public ResponseEntity<ApiResponse<MilestoneResponseDto>> updateMilestone(
            @PathVariable Long projectId,
            @PathVariable Long milestoneId,
            @Valid @RequestBody MilestoneRequestDto request) {
        log.info("Updating milestone {} for project {}", milestoneId, projectId);
        MilestoneResponseDto result = milestoneService.updateMilestone(projectId, milestoneId, request);
        return ResponseEntity.ok(ApiResponse.success("Milestone updated successfully", result));
    }

    @Operation(summary = "Delete milestone (soft delete)")
    @DeleteMapping("/{projectId}/milestones/{milestoneId}")
    public ResponseEntity<ApiResponse<Void>> deleteMilestone(
            @PathVariable Long projectId,
            @PathVariable Long milestoneId) {
        log.info("Deleting milestone {} for project {}", milestoneId, projectId);
        milestoneService.deleteMilestone(projectId, milestoneId);
        return ResponseEntity.ok(ApiResponse.success("Milestone deleted successfully", null));
    }

    @Operation(summary = "Get single milestone")
    @GetMapping("/{projectId}/milestones/{milestoneId}")
    public ResponseEntity<ApiResponse<MilestoneResponseDto>> getMilestone(
            @PathVariable Long projectId,
            @PathVariable Long milestoneId) {
        return ResponseEntity.ok(ApiResponse.success(milestoneService.getMilestone(projectId, milestoneId)));
    }

    @Operation(summary = "Search milestones")
    @GetMapping("/{projectId}/milestones")
    public ResponseEntity<ApiResponse<Page<MilestoneResponseDto>>> searchMilestones(
            @PathVariable Long projectId,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String priority,
            @RequestParam(required = false) Long ownerId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dateFrom,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dateTo,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "sequenceNumber,asc") String[] sort) {

        Sort sortOrder = sort.length == 2 && sort[1].equalsIgnoreCase("desc") 
                ? Sort.by(sort[0]).descending() 
                : Sort.by(sort[0]).ascending();

        Page<MilestoneResponseDto> result = milestoneService.searchMilestones(
                projectId, search, status, priority, ownerId, dateFrom, dateTo,
                PageRequest.of(page, size, sortOrder));
        return ResponseEntity.ok(ApiResponse.success(result));
    }

    @Operation(summary = "Get milestone stats")
    @GetMapping("/{projectId}/milestones/stats")
    public ResponseEntity<ApiResponse<MilestoneStatsDto>> getMilestoneStats(@PathVariable Long projectId) {
        return ResponseEntity.ok(ApiResponse.success(milestoneService.getMilestoneStats(projectId)));
    }

    @Operation(summary = "Get milestone timeline")
    @GetMapping("/{projectId}/milestones/timeline")
    public ResponseEntity<ApiResponse<List<MilestoneResponseDto>>> getMilestoneTimeline(@PathVariable Long projectId) {
        return ResponseEntity.ok(ApiResponse.success(milestoneService.getMilestoneTimeline(projectId)));
    }

    @Operation(summary = "Get milestones for calendar")
    @GetMapping("/milestones/calendar")
    public ResponseEntity<ApiResponse<List<MilestoneResponseDto>>> getMilestonesForCalendar(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate start,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate end) {
        return ResponseEntity.ok(ApiResponse.success(milestoneService.getMilestonesForCalendar(start, end)));
    }
}
