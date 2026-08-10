package com.crm.backend.project.service;

import com.crm.backend.auth.repository.UserRepository;
import com.crm.backend.common.service.BusinessCodeGeneratorService;
import com.crm.backend.exception.ResourceNotFoundException;
import com.crm.backend.exception.UnauthorizedException;
import com.crm.backend.notification.service.NotificationService;
import com.crm.backend.notification.dto.NotificationCreateDto;
import com.crm.backend.notification.enums.NotificationType;
import com.crm.backend.notification.enums.NotificationPriority;
import com.crm.backend.project.dto.ProjectDashboardStatsDto;
import com.crm.backend.project.dto.ProjectRequestDto;
import com.crm.backend.project.dto.ProjectResponseDto;
import com.crm.backend.project.entity.Project;
import com.crm.backend.project.entity.enums.ProjectPriority;
import com.crm.backend.project.entity.enums.ProjectStatus;
import com.crm.backend.project.entity.enums.ProjectType;
import com.crm.backend.project.repository.ProjectRepository;
import com.crm.backend.project.repository.ProjectSpecification;
import com.crm.backend.security.SecurityUser;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ProjectServiceImpl implements ProjectService {

    private final ProjectRepository projectRepository;
    private final BusinessCodeGeneratorService businessCodeGeneratorService;
    private final NotificationService notificationService;
    private final UserRepository userRepository;

    @Override
    @Transactional
    public ProjectResponseDto createProject(ProjectRequestDto request) {
        checkAccess("CREATE", null);
        try {
            Project project = mapToEntity(request);
            Project savedProject = projectRepository.save(project);
            businessCodeGeneratorService.assignProjectCode(savedProject);
            savedProject = projectRepository.save(savedProject);
            
            if (savedProject.getProjectManager() != null) {
                NotificationCreateDto dto = new NotificationCreateDto();
                dto.setTitle("New Project Assigned");
                dto.setMessage("New project assigned: " + savedProject.getProjectName());
                dto.setType(NotificationType.SYSTEM);
                dto.setUserId(savedProject.getProjectManager().getId());
                dto.setPriority(NotificationPriority.MEDIUM);
                notificationService.createNotification(dto);
            }
            
            return mapToDto(savedProject);
        } catch (Exception e) {
            log.error("Error creating project: ", e);
            throw e;
        }
    }

    @Override
    @Transactional
    public ProjectResponseDto updateProject(Long id, ProjectRequestDto request) {
        Project project = projectRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found with id: " + id));
        
        checkAccess("UPDATE", project);
        
        try {
            project.setProjectName(request.getProjectName());
            project.setClientName(request.getClientName());
            project.setDepartment(request.getDepartment());
            
            if (request.getPriority() != null) {
                project.setPriority(ProjectPriority.valueOf(request.getPriority()));
            }
            if (request.getProjectType() != null) {
                project.setProjectType(ProjectType.valueOf(request.getProjectType()));
            }
            if (request.getStatus() != null) {
                project.setStatus(ProjectStatus.valueOf(request.getStatus()));
            }
            
            if (request.getProjectManagerId() != null) {
                project.setProjectManager(userRepository.getReferenceById(request.getProjectManagerId()));
            } else {
                project.setProjectManager(null);
            }
            
            project.setStartDate(request.getStartDate());
            project.setPlannedEndDate(request.getEndDate());
            project.setEstimatedBudget(request.getBudget());
            
            Project updatedProject = projectRepository.save(project);
            
            if (updatedProject.getProjectManager() != null) {
                NotificationCreateDto dto = new NotificationCreateDto();
                dto.setTitle("Project Updated");
                dto.setMessage("Project updated: " + updatedProject.getProjectName());
                dto.setType(NotificationType.SYSTEM);
                dto.setUserId(updatedProject.getProjectManager().getId());
                dto.setPriority(NotificationPriority.MEDIUM);
                notificationService.createNotification(dto);
            }
            
            return mapToDto(updatedProject);
        } catch (Exception e) {
            log.error("Error updating project: ", e);
            throw e;
        }
    }

    @Override
    @Transactional
    public void deleteProject(Long id) {
        Project project = projectRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found with id: " + id));
        checkAccess("DELETE", project);
        
        try {
            projectRepository.delete(project);
            projectRepository.flush();
        } catch (Exception e) {
            log.error("Error deleting project: ", e);
            throw e;
        }
    }

    @Override
    public ProjectResponseDto getProjectById(Long id) {
        Project project = projectRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found with id: " + id));
        checkAccess("READ", project);
        return mapToDto(project);
    }

    @Override
    public Page<ProjectResponseDto> searchProjects(
            String status, String priority, String department, 
            String projectType, Long projectManagerId, String search, Pageable pageable) {
        
        Long currentUserId = getCurrentUserId();
        String role = getCurrentUserRole();
        
        Long filterManagerId = projectManagerId;
        if ("ROLE_TEAM_LEAD".equals(role) || "ROLE_EMPLOYEE".equals(role)) {
            filterManagerId = currentUserId; 
        }
        
        Specification<Project> spec = ProjectSpecification.getProjectsByCriteria(
                status, priority, department, projectType, filterManagerId, search);
                
        return projectRepository.findAll(spec, pageable).map(this::mapToDto);
    }

    @Override
    public ProjectDashboardStatsDto getDashboardStats() {
        Long currentUserId = getCurrentUserId();
        String role = getCurrentUserRole();
        
        Long filterManagerId = null;
        if ("ROLE_TEAM_LEAD".equals(role) || "ROLE_EMPLOYEE".equals(role)) {
            filterManagerId = currentUserId;
        }
        
        Specification<Project> spec = ProjectSpecification.getProjectsByCriteria(
                null, null, null, null, filterManagerId, null);
        List<Project> projects = projectRepository.findAll(spec);
        
        long total = projects.size();
        long active = projects.stream().filter(p -> p.getStatus() != null && "ACTIVE".equalsIgnoreCase(p.getStatus().name())).count();
        long completed = projects.stream().filter(p -> p.getStatus() != null && "COMPLETED".equalsIgnoreCase(p.getStatus().name())).count();
        long delayed = projects.stream().filter(p -> p.getStatus() != null && "DELAYED".equalsIgnoreCase(p.getStatus().name())).count();
        long atRisk = projects.stream().filter(p -> p.getStatus() != null && "AT_RISK".equalsIgnoreCase(p.getStatus().name())).count();
        
        BigDecimal totalBudget = projects.stream()
                .map(Project::getEstimatedBudget)
                .filter(b -> b != null)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
                
        BigDecimal utilization = totalBudget.compareTo(BigDecimal.ZERO) > 0 ? 
                new BigDecimal("50.0") : BigDecimal.ZERO; 
        
        return ProjectDashboardStatsDto.builder()
                .totalProjects(total)
                .activeProjects(active)
                .completedProjects(completed)
                .delayedProjects(delayed)
                .atRiskProjects(atRisk)
                .totalBudget(totalBudget)
                .budgetUtilization(utilization)
                .build();
    }
    
    private void checkAccess(String action, Project project) {
        String role = getCurrentUserRole();
        Long userId = getCurrentUserId();
        
        if ("ROLE_ADMIN".equals(role)) return;
        
        if ("ROLE_PROJECT_MANAGER".equals(role)) {
            if (project != null && project.getProjectManager() != null && !project.getProjectManager().getId().equals(userId)) {
                throw new UnauthorizedException("You don't have access to this project");
            }
            return;
        }
        
        if ("ROLE_TEAM_LEAD".equals(role)) {
            if ("DELETE".equals(action) || "CREATE".equals(action)) {
                throw new UnauthorizedException("Team Lead cannot " + action + " projects.");
            }
            if (project != null && project.getProjectManager() != null && !userId.equals(project.getProjectManager().getId())) {
                throw new UnauthorizedException("Access denied. Not assigned to this project.");
            }
            return;
        }
        
        if ("ROLE_EMPLOYEE".equals(role)) {
            if (!"READ".equals(action)) {
                throw new UnauthorizedException("Employee can only READ projects.");
            }
            if (project != null && project.getProjectManager() != null && !userId.equals(project.getProjectManager().getId())) {
                throw new UnauthorizedException("Access denied. Not assigned to this project.");
            }
            return;
        }
        
        throw new UnauthorizedException("Unknown role or access denied.");
    }

    private Long getCurrentUserId() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getPrincipal() instanceof SecurityUser) {
            return ((SecurityUser) auth.getPrincipal()).getId();
        }
        return 1L;
    }
    
    private String getCurrentUserRole() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getAuthorities() != null) {
            for (GrantedAuthority authority : auth.getAuthorities()) {
                return authority.getAuthority();
            }
        }
        return "ROLE_EMPLOYEE";
    }

    private Project mapToEntity(ProjectRequestDto dto) {
        Project project = new Project();
        project.setProjectName(dto.getProjectName());
        project.setClientName(dto.getClientName());
        project.setDepartment(dto.getDepartment());
        if (dto.getPriority() != null) {
            project.setPriority(ProjectPriority.valueOf(dto.getPriority()));
        }
        if (dto.getProjectType() != null) {
            project.setProjectType(ProjectType.valueOf(dto.getProjectType()));
        }
        if (dto.getStatus() != null) {
            project.setStatus(ProjectStatus.valueOf(dto.getStatus()));
        }
        if (dto.getProjectManagerId() != null) {
            project.setProjectManager(userRepository.getReferenceById(dto.getProjectManagerId()));
        }
        project.setStartDate(dto.getStartDate());
        project.setPlannedEndDate(dto.getEndDate());
        project.setEstimatedBudget(dto.getBudget());
        return project;
    }

    private ProjectResponseDto mapToDto(Project project) {
        ProjectResponseDto dto = new ProjectResponseDto();
        dto.setId(project.getId());
        dto.setProjectCode(project.getProjectCode());
        dto.setProjectName(project.getProjectName());
        dto.setClientName(project.getClientName());
        dto.setDepartment(project.getDepartment());
        dto.setPriority(project.getPriority() != null ? project.getPriority().name() : null);
        dto.setProjectType(project.getProjectType() != null ? project.getProjectType().name() : null);
        dto.setStatus(project.getStatus() != null ? project.getStatus().name() : null);
        dto.setProjectManagerId(project.getProjectManager() != null ? project.getProjectManager().getId() : null);
        dto.setStartDate(project.getStartDate());
        dto.setEndDate(project.getPlannedEndDate());
        dto.setBudget(project.getEstimatedBudget());
        return dto;
    }
}
