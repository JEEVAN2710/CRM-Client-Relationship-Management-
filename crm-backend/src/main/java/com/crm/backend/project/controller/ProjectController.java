package com.crm.backend.project.controller;

import com.crm.backend.project.dto.ProjectDashboardStatsDto;
import com.crm.backend.project.dto.ProjectRequestDto;
import com.crm.backend.project.dto.ProjectResponseDto;
import com.crm.backend.project.service.ProjectService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/projects")
@RequiredArgsConstructor
@Tag(name = "Project Management", description = "Endpoints for managing projects")
public class ProjectController {

    private final ProjectService projectService;

    @PostMapping
    @Operation(summary = "Create a new project", description = "Creates a new project and assigns a project code")
    public ResponseEntity<ProjectResponseDto> createProject(@Valid @RequestBody ProjectRequestDto request) {
        return new ResponseEntity<>(projectService.createProject(request), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update an existing project", description = "Updates details of an existing project")
    public ResponseEntity<ProjectResponseDto> updateProject(
            @PathVariable Long id,
            @Valid @RequestBody ProjectRequestDto request) {
        return ResponseEntity.ok(projectService.updateProject(id, request));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a project", description = "Deletes a project by its ID")
    public ResponseEntity<Void> deleteProject(@PathVariable Long id) {
        projectService.deleteProject(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get project details", description = "Retrieves project details by ID")
    public ResponseEntity<ProjectResponseDto> getProjectById(@PathVariable Long id) {
        return ResponseEntity.ok(projectService.getProjectById(id));
    }

    @GetMapping
    @Operation(summary = "Search projects", description = "Searches projects with filters and pagination")
    public ResponseEntity<Page<ProjectResponseDto>> searchProjects(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String priority,
            @RequestParam(required = false) String department,
            @RequestParam(required = false) String projectType,
            @RequestParam(required = false) Long projectManagerId,
            @RequestParam(required = false) String search,
            Pageable pageable) {
        try {
            return ResponseEntity.ok(projectService.searchProjects(
                    status, priority, department, projectType, projectManagerId, search, pageable));
        } catch (Exception e) {
            java.io.StringWriter sw = new java.io.StringWriter();
            e.printStackTrace(new java.io.PrintWriter(sw));
            throw new RuntimeException("ERROR_STACKTRACE: " + sw.toString());
        }
    }

    @GetMapping("/dashboard/stats")
    @Operation(summary = "Get project dashboard stats", description = "Retrieves statistics for the project dashboard")
    public ResponseEntity<ProjectDashboardStatsDto> getDashboardStats() {
        return ResponseEntity.ok(projectService.getDashboardStats());
    }
}
