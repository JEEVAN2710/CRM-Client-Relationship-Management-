package com.crm.backend.project.service;

import com.crm.backend.project.dto.ProjectDashboardStatsDto;
import com.crm.backend.project.dto.ProjectRequestDto;
import com.crm.backend.project.dto.ProjectResponseDto;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface ProjectService {
    ProjectResponseDto createProject(ProjectRequestDto request);
    ProjectResponseDto updateProject(Long id, ProjectRequestDto request);
    void deleteProject(Long id);
    ProjectResponseDto getProjectById(Long id);
    Page<ProjectResponseDto> searchProjects(
            String status, String priority, String department, 
            String projectType, Long projectManagerId, String search, Pageable pageable);
    ProjectDashboardStatsDto getDashboardStats();
}
