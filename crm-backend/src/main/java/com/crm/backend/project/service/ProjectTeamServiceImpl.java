package com.crm.backend.project.service;

import com.crm.backend.activity.dto.RecordActivityRequest;
import com.crm.backend.activity.entity.ActivityType;
import com.crm.backend.activity.entity.EntityType;
import com.crm.backend.activity.entity.Severity;
import com.crm.backend.activity.service.ActivityService;
import com.crm.backend.exception.BadRequestException;
import com.crm.backend.exception.ResourceNotFoundException;
import com.crm.backend.exception.UnauthorizedException;
import com.crm.backend.hr.employee.entity.Employee;
import com.crm.backend.hr.employee.enums.EmploymentStatus;
import com.crm.backend.hr.employee.repository.EmployeeRepository;
import com.crm.backend.notification.dto.NotificationCreateDto;
import com.crm.backend.notification.enums.NotificationPriority;
import com.crm.backend.notification.enums.NotificationType;
import com.crm.backend.notification.service.NotificationService;
import com.crm.backend.project.dto.TeamMemberRequestDto;
import com.crm.backend.project.dto.TeamMemberResponseDto;
import com.crm.backend.project.dto.TeamStatsDto;
import com.crm.backend.project.entity.Project;
import com.crm.backend.project.entity.ProjectTeamMember;
import com.crm.backend.project.entity.enums.ProjectRole;
import com.crm.backend.project.repository.ProjectRepository;
import com.crm.backend.project.repository.ProjectTeamMemberRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class ProjectTeamServiceImpl implements ProjectTeamService {

    private final ProjectTeamMemberRepository teamMemberRepository;
    private final ProjectRepository projectRepository;
    private final EmployeeRepository employeeRepository;
    private final NotificationService notificationService;
    private final ActivityService activityService;

    // -------------------------------------------------------------------------
    // Add Member
    // -------------------------------------------------------------------------

    @Override
    @Transactional
    public TeamMemberResponseDto addMember(Long projectId, TeamMemberRequestDto request) {
        checkWriteAccess();
        try {
            Project project = getProject(projectId);
            Employee employee = getActiveEmployee(request.getEmployeeId());

            // Business rule: one member per project (unique constraint)
            if (teamMemberRepository.existsByProjectIdAndEmployeeIdAndIsDeletedFalse(projectId, employee.getId())) {
                throw new BadRequestException("Employee is already a member of this project.");
            }

            // Business rule: only one Project Manager per project
            if (ProjectRole.PROJECT_MANAGER.equals(request.getProjectRole())) {
                if (teamMemberRepository.existsByProjectIdAndProjectRoleAndActiveAndIsDeletedFalse(
                        projectId, ProjectRole.PROJECT_MANAGER, true)) {
                    throw new BadRequestException("This project already has an active Project Manager. Remove or change the existing PM first.");
                }
            }

            ProjectTeamMember member = ProjectTeamMember.builder()
                    .project(project)
                    .employee(employee)
                    .projectRole(request.getProjectRole())
                    .allocationPercentage(request.getAllocationPercentage())
                    .joinedDate(request.getJoinedDate())
                    .active(true)
                    .build();

            ProjectTeamMember saved = teamMemberRepository.save(member);

            // Notifications
            sendNotification(employee.getUserId(),
                    "Added to Project",
                    "You have been added to project \"" + project.getProjectName() + "\" as " + formatRole(request.getProjectRole()),
                    NotificationType.SYSTEM, project.getId());

            // Activity timeline
            recordActivity(project.getId(), project.getProjectName(), ActivityType.ASSIGN,
                    "Member Added",
                    employee.getFirstName() + " " + employee.getLastName() + " added as " + formatRole(request.getProjectRole()),
                    Severity.SUCCESS, "👤");

            return mapToDto(saved);
        } catch (BadRequestException | ResourceNotFoundException | UnauthorizedException e) {
            throw e;
        } catch (Exception e) {
            log.error("Error adding team member to project {}: ", projectId, e);
            throw e;
        }
    }

    // -------------------------------------------------------------------------
    // Update Member
    // -------------------------------------------------------------------------

    @Override
    @Transactional
    public TeamMemberResponseDto updateMember(Long projectId, Long memberId, TeamMemberRequestDto request) {
        checkWriteAccess();
        try {
            ProjectTeamMember member = getMember(memberId, projectId);
            Project project = member.getProject();

            String oldRole = member.getProjectRole().name();
            int oldAlloc = member.getAllocationPercentage();

            // Business rule: only one Project Manager
            if (ProjectRole.PROJECT_MANAGER.equals(request.getProjectRole())
                    && !ProjectRole.PROJECT_MANAGER.equals(member.getProjectRole())) {
                if (teamMemberRepository.existsByProjectIdAndProjectRoleAndActiveAndIsDeletedFalse(
                        projectId, ProjectRole.PROJECT_MANAGER, true)) {
                    throw new BadRequestException("This project already has an active Project Manager.");
                }
            }

            member.setProjectRole(request.getProjectRole());
            member.setAllocationPercentage(request.getAllocationPercentage());
            member.setJoinedDate(request.getJoinedDate());

            ProjectTeamMember updated = teamMemberRepository.save(member);
            Employee employee = member.getEmployee();

            // Notify on role change
            if (!oldRole.equals(request.getProjectRole().name())) {
                sendNotification(employee.getUserId(),
                        "Project Role Changed",
                        "Your role in \"" + project.getProjectName() + "\" changed to " + formatRole(request.getProjectRole()),
                        NotificationType.SYSTEM, project.getId());

                recordActivity(project.getId(), project.getProjectName(), ActivityType.UPDATE,
                        "Role Changed",
                        employee.getFirstName() + " " + employee.getLastName() +
                        " role changed from " + formatRole(ProjectRole.valueOf(oldRole)) + " to " + formatRole(request.getProjectRole()),
                        Severity.INFO, "🔄");
            }

            // Notify on allocation change
            if (oldAlloc != request.getAllocationPercentage()) {
                sendNotification(employee.getUserId(),
                        "Allocation Updated",
                        "Your allocation in \"" + project.getProjectName() + "\" changed from " + oldAlloc + "% to " + request.getAllocationPercentage() + "%",
                        NotificationType.SYSTEM, project.getId());

                recordActivity(project.getId(), project.getProjectName(), ActivityType.UPDATE,
                        "Allocation Updated",
                        employee.getFirstName() + " " + employee.getLastName() +
                        " allocation updated from " + oldAlloc + "% to " + request.getAllocationPercentage() + "%",
                        Severity.INFO, "📊");
            }

            return mapToDto(updated);
        } catch (BadRequestException | ResourceNotFoundException | UnauthorizedException e) {
            throw e;
        } catch (Exception e) {
            log.error("Error updating team member {} in project {}: ", memberId, projectId, e);
            throw e;
        }
    }

    // -------------------------------------------------------------------------
    // Remove Member (soft delete)
    // -------------------------------------------------------------------------

    @Override
    @Transactional
    public void removeMember(Long projectId, Long memberId) {
        checkWriteAccess();
        try {
            ProjectTeamMember member = getMember(memberId, projectId);
            Project project = member.getProject();
            Employee employee = member.getEmployee();

            member.setDeleted(true);
            member.setActive(false);
            member.setLeftDate(LocalDate.now());
            teamMemberRepository.save(member);

            sendNotification(employee.getUserId(),
                    "Removed from Project",
                    "You have been removed from project \"" + project.getProjectName() + "\"",
                    NotificationType.SYSTEM, project.getId());

            recordActivity(project.getId(), project.getProjectName(), ActivityType.DELETE,
                    "Member Removed",
                    employee.getFirstName() + " " + employee.getLastName() + " removed from project",
                    Severity.WARNING, "🗑️");
        } catch (BadRequestException | ResourceNotFoundException | UnauthorizedException e) {
            throw e;
        } catch (Exception e) {
            log.error("Error removing member {} from project {}: ", memberId, projectId, e);
            throw e;
        }
    }

    // -------------------------------------------------------------------------
    // Deactivate Member
    // -------------------------------------------------------------------------

    @Override
    @Transactional
    public void deactivateMember(Long projectId, Long memberId) {
        checkWriteAccess();
        try {
            ProjectTeamMember member = getMember(memberId, projectId);
            member.setActive(false);
            member.setLeftDate(LocalDate.now());
            teamMemberRepository.save(member);

            recordActivity(member.getProject().getId(), member.getProject().getProjectName(),
                    ActivityType.STATUS_CHANGE, "Member Deactivated",
                    member.getEmployee().getFirstName() + " " + member.getEmployee().getLastName() + " deactivated",
                    Severity.WARNING, "⏸️");
        } catch (ResourceNotFoundException | UnauthorizedException e) {
            throw e;
        } catch (Exception e) {
            log.error("Error deactivating member {} in project {}: ", memberId, projectId, e);
            throw e;
        }
    }

    // -------------------------------------------------------------------------
    // Reactivate Member
    // -------------------------------------------------------------------------

    @Override
    @Transactional
    public void reactivateMember(Long projectId, Long memberId) {
        checkWriteAccess();
        try {
            ProjectTeamMember member = getMember(memberId, projectId);
            // Re-validate employee still active
            getActiveEmployee(member.getEmployee().getId());
            member.setActive(true);
            member.setLeftDate(null);
            teamMemberRepository.save(member);

            recordActivity(member.getProject().getId(), member.getProject().getProjectName(),
                    ActivityType.STATUS_CHANGE, "Member Reactivated",
                    member.getEmployee().getFirstName() + " " + member.getEmployee().getLastName() + " reactivated",
                    Severity.SUCCESS, "▶️");
        } catch (BadRequestException | ResourceNotFoundException | UnauthorizedException e) {
            throw e;
        } catch (Exception e) {
            log.error("Error reactivating member {} in project {}: ", memberId, projectId, e);
            throw e;
        }
    }

    // -------------------------------------------------------------------------
    // Search Team Members
    // -------------------------------------------------------------------------

    @Override
    @Transactional(readOnly = true)
    public Page<TeamMemberResponseDto> searchTeamMembers(Long projectId, String search,
                                                          String department, String role,
                                                          Boolean active, Pageable pageable) {
        try {
            ProjectRole projectRole = null;
            if (role != null && !role.isBlank()) {
                try {
                    projectRole = ProjectRole.valueOf(role);
                } catch (IllegalArgumentException ignored) {
                    log.warn("Unknown project role filter: {}", role);
                }
            }
            return teamMemberRepository.searchTeamMembers(
                    projectId,
                    (search != null && !search.isBlank()) ? search : null,
                    (department != null && !department.isBlank()) ? department : null,
                    projectRole,
                    active,
                    pageable
            ).map(this::mapToDto);
        } catch (Exception e) {
            log.error("Error searching team members for project {}: ", projectId, e);
            throw e;
        }
    }

    // -------------------------------------------------------------------------
    // Get Projects by Employee (for Employee Profile tab)
    // -------------------------------------------------------------------------

    @Override
    @Transactional(readOnly = true)
    public List<TeamMemberResponseDto> getProjectsByEmployee(Long employeeId) {
        try {
            return teamMemberRepository.findByEmployeeIdAndIsDeletedFalse(employeeId)
                    .stream()
                    .map(this::mapToDto)
                    .collect(Collectors.toList());
        } catch (Exception e) {
            log.error("Error fetching projects for employee {}: ", employeeId, e);
            throw e;
        }
    }

    // -------------------------------------------------------------------------
    // Team Stats (for Project Dashboard)
    // -------------------------------------------------------------------------

    @Override
    @Transactional(readOnly = true)
    public TeamStatsDto getTeamStats(Long projectId) {
        try {
            long total = teamMemberRepository.countByProjectIdAndActiveAndIsDeletedFalse(projectId, false)
                       + teamMemberRepository.countByProjectIdAndActiveAndIsDeletedFalse(projectId, true);
            long activeMembers = teamMemberRepository.countByProjectIdAndActiveAndIsDeletedFalse(projectId, true);

            long developers = teamMemberRepository.countByProjectAndRole(projectId, ProjectRole.BACKEND_DEVELOPER)
                    + teamMemberRepository.countByProjectAndRole(projectId, ProjectRole.FRONTEND_DEVELOPER)
                    + teamMemberRepository.countByProjectAndRole(projectId, ProjectRole.FULL_STACK_DEVELOPER);
            long qa = teamMemberRepository.countByProjectAndRole(projectId, ProjectRole.QA_ENGINEER);
            long designers = teamMemberRepository.countByProjectAndRole(projectId, ProjectRole.UI_UX_DESIGNER);
            long managers = teamMemberRepository.countByProjectAndRole(projectId, ProjectRole.PROJECT_MANAGER)
                    + teamMemberRepository.countByProjectAndRole(projectId, ProjectRole.TEAM_LEAD)
                    + teamMemberRepository.countByProjectAndRole(projectId, ProjectRole.SCRUM_MASTER)
                    + teamMemberRepository.countByProjectAndRole(projectId, ProjectRole.PRODUCT_OWNER);

            Double avgAlloc = teamMemberRepository.avgAllocationByProject(projectId);

            return TeamStatsDto.builder()
                    .totalMembers(total)
                    .activeMembers(activeMembers)
                    .developers(developers)
                    .qaEngineers(qa)
                    .designers(designers)
                    .managers(managers)
                    .averageAllocation(avgAlloc != null ? Math.round(avgAlloc * 10.0) / 10.0 : 0.0)
                    .build();
        } catch (Exception e) {
            log.error("Error fetching team stats for project {}: ", projectId, e);
            throw e;
        }
    }

    // =========================================================================
    // Private helpers
    // =========================================================================

    private Project getProject(Long projectId) {
        return projectRepository.findById(projectId)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found with id: " + projectId));
    }

    private Employee getActiveEmployee(Long employeeId) {
        Employee employee = employeeRepository.findByIdAndIsDeletedFalse(employeeId)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found with id: " + employeeId));
        if (EmploymentStatus.RESIGNED.equals(employee.getEmploymentStatus())
                || EmploymentStatus.TERMINATED.equals(employee.getEmploymentStatus())) {
            throw new BadRequestException("Cannot assign employee with status: " + employee.getEmploymentStatus());
        }
        return employee;
    }

    private ProjectTeamMember getMember(Long memberId, Long projectId) {
        ProjectTeamMember member = teamMemberRepository.findById(memberId)
                .filter(m -> !m.isDeleted())
                .orElseThrow(() -> new ResourceNotFoundException("Team member not found with id: " + memberId));
        if (!member.getProject().getId().equals(projectId)) {
            throw new BadRequestException("Member does not belong to the specified project.");
        }
        return member;
    }

    private void checkWriteAccess() {
        String role = getCurrentUserRole();
        if (!Arrays.asList("ROLE_ADMIN", "ROLE_PROJECT_MANAGER").contains(role)) {
            throw new UnauthorizedException("You do not have permission to manage project team members.");
        }
    }

    private String getCurrentUserRole() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getAuthorities() != null) {
            for (GrantedAuthority authority : auth.getAuthorities()) {
                return authority.getAuthority();
            }
        }
        return "";
    }

    private void sendNotification(Long userId, String title, String message,
                                   NotificationType type, Long referenceId) {
        try {
            NotificationCreateDto dto = new NotificationCreateDto();
            dto.setTitle(title);
            dto.setMessage(message);
            dto.setType(type);
            dto.setUserId(userId);
            dto.setPriority(NotificationPriority.MEDIUM);
            dto.setReferenceType("PROJECT");
            dto.setReferenceId(referenceId);
            notificationService.createNotification(dto);
        } catch (Exception e) {
            log.warn("Failed to send notification to user {}: {}", userId, e.getMessage());
        }
    }

    private void recordActivity(Long entityId, String entityName, ActivityType activityType,
                                 String title, String description, Severity severity, String icon) {
        try {
            activityService.recordActivity(RecordActivityRequest.builder()
                    .entityType(EntityType.PROJECT)
                    .entityId(entityId)
                    .entityName(entityName)
                    .activityType(activityType)
                    .title(title)
                    .description(description)
                    .severity(severity)
                    .icon(icon)
                    .build());
        } catch (Exception e) {
            log.warn("Failed to record activity for project {}: {}", entityId, e.getMessage());
        }
    }

    private String formatRole(ProjectRole role) {
        String[] words = role.name().toLowerCase().split("_");
        StringBuilder sb = new StringBuilder();
        for (String word : words) {
            if (!word.isEmpty()) {
                if (sb.length() > 0) sb.append(' ');
                sb.append(Character.toUpperCase(word.charAt(0))).append(word.substring(1));
            }
        }
        return sb.toString();
    }

    private TeamMemberResponseDto mapToDto(ProjectTeamMember m) {
        Employee emp = m.getEmployee();
        Project proj = m.getProject();

        return TeamMemberResponseDto.builder()
                .id(m.getId())
                .employeeId(emp.getId())
                .employeeCode(emp.getEmployeeCode())
                .firstName(emp.getFirstName())
                .lastName(emp.getLastName())
                .fullName(emp.getFirstName() + " " + emp.getLastName())
                .email(emp.getEmail())
                .phone(emp.getPhone())
                .department(emp.getDepartment())
                .designation(emp.getDesignation())
                .profilePhoto(emp.getProfilePhoto())
                .employmentStatus(emp.getEmploymentStatus() != null ? emp.getEmploymentStatus().name() : null)
                .projectId(proj.getId())
                .projectCode(proj.getProjectCode())
                .projectName(proj.getProjectName())
                .projectRole(m.getProjectRole().name())
                .projectRoleLabel(formatRole(m.getProjectRole()))
                .allocationPercentage(m.getAllocationPercentage())
                .joinedDate(m.getJoinedDate())
                .leftDate(m.getLeftDate())
                .active(m.isActive())
                .createdAt(m.getCreatedAt())
                .updatedAt(m.getUpdatedAt())
                .build();
    }
}
