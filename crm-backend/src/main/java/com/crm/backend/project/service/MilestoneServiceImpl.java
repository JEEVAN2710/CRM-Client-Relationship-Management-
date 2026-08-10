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
import com.crm.backend.hr.employee.repository.EmployeeRepository;
import com.crm.backend.notification.dto.NotificationCreateDto;
import com.crm.backend.notification.enums.NotificationPriority;
import com.crm.backend.notification.enums.NotificationType;
import com.crm.backend.notification.service.NotificationService;
import com.crm.backend.project.dto.MilestoneRequestDto;
import com.crm.backend.project.dto.MilestoneResponseDto;
import com.crm.backend.project.dto.MilestoneStatsDto;
import com.crm.backend.project.entity.Project;
import com.crm.backend.project.entity.ProjectMilestone;
import com.crm.backend.project.entity.enums.MilestonePriority;
import com.crm.backend.project.entity.enums.MilestoneStatus;
import com.crm.backend.project.repository.MilestoneRepository;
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
public class MilestoneServiceImpl implements MilestoneService {

    private final MilestoneRepository milestoneRepository;
    private final ProjectRepository projectRepository;
    private final ProjectTeamMemberRepository teamMemberRepository;
    private final EmployeeRepository employeeRepository;
    private final NotificationService notificationService;
    private final ActivityService activityService;

    @Override
    @Transactional
    public MilestoneResponseDto createMilestone(Long projectId, MilestoneRequestDto request) {
        checkWriteAccess();
        try {
            Project project = projectRepository.findById(projectId)
                    .orElseThrow(() -> new ResourceNotFoundException("Project not found with id: " + projectId));

            validateDatesWithinProject(project, request.getStartDate(), request.getPlannedEndDate());

            Employee owner = null;
            if (request.getOwnerEmployeeId() != null) {
                if (!teamMemberRepository.existsByProjectIdAndEmployeeIdAndIsDeletedFalse(projectId, request.getOwnerEmployeeId())) {
                    throw new BadRequestException("Owner must be an active team member of the project.");
                }
                owner = employeeRepository.findByIdAndIsDeletedFalse(request.getOwnerEmployeeId())
                        .orElseThrow(() -> new ResourceNotFoundException("Employee not found"));
            }

            Integer seq = request.getSequenceNumber();
            if (seq == null) {
                seq = milestoneRepository.findMaxSequenceNumberByProjectId(projectId).orElse(0) + 1;
            }

            ProjectMilestone milestone = ProjectMilestone.builder()
                    .project(project)
                    .milestoneCode(java.util.UUID.randomUUID().toString().substring(0, 15))
                    .title(request.getTitle())
                    .description(request.getDescription())
                    .status(request.getStatus() != null ? request.getStatus() : MilestoneStatus.PLANNED)
                    .priority(request.getPriority() != null ? request.getPriority() : MilestonePriority.MEDIUM)
                    .startDate(request.getStartDate())
                    .plannedEndDate(request.getPlannedEndDate())
                    .completionPercentage(0)
                    .owner(owner)
                    .estimatedHours(request.getEstimatedHours())
                    .actualHours(java.math.BigDecimal.ZERO)
                    .sequenceNumber(seq)
                    .build();

            ProjectMilestone saved = milestoneRepository.save(milestone);
            saved.setMilestoneCode(String.format("MS-%06d", saved.getId()));
            saved = milestoneRepository.save(saved);

            if (owner != null) {
                sendNotification(owner.getUserId(), "Milestone Assigned",
                        "You have been assigned to milestone '" + saved.getTitle() + "' in project '" + project.getProjectName() + "'",
                        NotificationType.SYSTEM, project.getId());
            }

            recordActivity(project.getId(), project.getProjectName(), ActivityType.CREATE,
                    "Milestone Created", "Milestone '" + saved.getTitle() + "' created", Severity.SUCCESS, "🏁");

            return mapToDto(saved);
        } catch (BadRequestException | ResourceNotFoundException | UnauthorizedException e) {
            throw e;
        } catch (Exception e) {
            log.error("Error creating milestone in project {}: ", projectId, e);
            throw e;
        }
    }

    @Override
    @Transactional
    public MilestoneResponseDto updateMilestone(Long projectId, Long milestoneId, MilestoneRequestDto request) {
        checkWriteAccess();
        try {
            ProjectMilestone milestone = milestoneRepository.findByIdAndIsDeletedFalse(milestoneId)
                    .orElseThrow(() -> new ResourceNotFoundException("Milestone not found with id: " + milestoneId));
            
            if (!milestone.getProject().getId().equals(projectId)) {
                throw new BadRequestException("Milestone does not belong to the given project.");
            }

            Project project = milestone.getProject();
            validateDatesWithinProject(project, request.getStartDate(), request.getPlannedEndDate());

            MilestoneStatus oldStatus = milestone.getStatus();
            Employee oldOwner = milestone.getOwner();

            Employee newOwner = oldOwner;
            if (request.getOwnerEmployeeId() != null) {
                if (oldOwner == null || !oldOwner.getId().equals(request.getOwnerEmployeeId())) {
                    if (!teamMemberRepository.existsByProjectIdAndEmployeeIdAndIsDeletedFalse(projectId, request.getOwnerEmployeeId())) {
                        throw new BadRequestException("Owner must be an active team member of the project.");
                    }
                    newOwner = employeeRepository.findByIdAndIsDeletedFalse(request.getOwnerEmployeeId())
                            .orElseThrow(() -> new ResourceNotFoundException("Employee not found"));
                }
            } else {
                newOwner = null;
            }

            milestone.setTitle(request.getTitle());
            milestone.setDescription(request.getDescription());
            milestone.setStatus(request.getStatus());
            milestone.setPriority(request.getPriority());
            milestone.setStartDate(request.getStartDate());
            milestone.setPlannedEndDate(request.getPlannedEndDate());
            milestone.setOwner(newOwner);
            milestone.setEstimatedHours(request.getEstimatedHours());
            if (request.getSequenceNumber() != null) {
                milestone.setSequenceNumber(request.getSequenceNumber());
            }

            if (request.getStatus() == MilestoneStatus.COMPLETED && oldStatus != MilestoneStatus.COMPLETED) {
                milestone.setActualCompletionDate(LocalDate.now());
                milestone.setCompletionPercentage(100);
            }

            ProjectMilestone updated = milestoneRepository.save(milestone);

            if (newOwner != null && (oldOwner == null || !oldOwner.getId().equals(newOwner.getId()))) {
                sendNotification(newOwner.getUserId(), "Milestone Assigned",
                        "You have been assigned to milestone '" + updated.getTitle() + "' in project '" + project.getProjectName() + "'",
                        NotificationType.SYSTEM, project.getId());
            }

            if (request.getStatus() == MilestoneStatus.COMPLETED && oldStatus != MilestoneStatus.COMPLETED) {
                if (newOwner != null) {
                    sendNotification(newOwner.getUserId(), "Milestone Completed",
                            "Milestone '" + updated.getTitle() + "' in project '" + project.getProjectName() + "' is completed.",
                            NotificationType.SYSTEM, project.getId());
                }
                recordActivity(project.getId(), project.getProjectName(), ActivityType.COMPLETE,
                        "Milestone Completed", "Milestone '" + updated.getTitle() + "' marked as completed", Severity.SUCCESS, "🏆");
            } else if (oldStatus != request.getStatus()) {
                recordActivity(project.getId(), project.getProjectName(), ActivityType.STATUS_CHANGE,
                        "Milestone Status Changed", "Milestone '" + updated.getTitle() + "' status changed to " + formatStatus(request.getStatus()), Severity.INFO, "🔄");
            } else {
                recordActivity(project.getId(), project.getProjectName(), ActivityType.UPDATE,
                        "Milestone Updated", "Milestone '" + updated.getTitle() + "' updated", Severity.INFO, "✏️");
            }

            return mapToDto(updated);
        } catch (BadRequestException | ResourceNotFoundException | UnauthorizedException e) {
            throw e;
        } catch (Exception e) {
            log.error("Error updating milestone {} in project {}: ", milestoneId, projectId, e);
            throw e;
        }
    }

    @Override
    @Transactional
    public void deleteMilestone(Long projectId, Long milestoneId) {
        checkWriteAccess();
        try {
            ProjectMilestone milestone = milestoneRepository.findByIdAndIsDeletedFalse(milestoneId)
                    .orElseThrow(() -> new ResourceNotFoundException("Milestone not found with id: " + milestoneId));

            if (!milestone.getProject().getId().equals(projectId)) {
                throw new BadRequestException("Milestone does not belong to the given project.");
            }

            milestone.setDeleted(true);
            milestoneRepository.save(milestone);

            if (milestone.getOwner() != null) {
                sendNotification(milestone.getOwner().getUserId(), "Milestone Deleted",
                        "Milestone '" + milestone.getTitle() + "' has been deleted in project '" + milestone.getProject().getProjectName() + "'",
                        NotificationType.SYSTEM, milestone.getProject().getId());
            }

            recordActivity(milestone.getProject().getId(), milestone.getProject().getProjectName(), ActivityType.DELETE,
                    "Milestone Deleted", "Milestone '" + milestone.getTitle() + "' deleted", Severity.WARNING, "🗑️");

        } catch (BadRequestException | ResourceNotFoundException | UnauthorizedException e) {
            throw e;
        } catch (Exception e) {
            log.error("Error deleting milestone {} in project {}: ", milestoneId, projectId, e);
            throw e;
        }
    }

    @Override
    @Transactional(readOnly = true)
    public MilestoneResponseDto getMilestone(Long projectId, Long milestoneId) {
        try {
            ProjectMilestone milestone = milestoneRepository.findByIdAndIsDeletedFalse(milestoneId)
                    .orElseThrow(() -> new ResourceNotFoundException("Milestone not found with id: " + milestoneId));

            if (!milestone.getProject().getId().equals(projectId)) {
                throw new BadRequestException("Milestone does not belong to the given project.");
            }

            return mapToDto(milestone);
        } catch (Exception e) {
            log.error("Error fetching milestone {} in project {}: ", milestoneId, projectId, e);
            throw e;
        }
    }

    @Override
    @Transactional(readOnly = true)
    public Page<MilestoneResponseDto> searchMilestones(Long projectId, String search, String status, String priority, Long ownerId, LocalDate dateFrom, LocalDate dateTo, Pageable pageable) {
        try {
            MilestoneStatus mStatus = null;
            if (status != null && !status.isBlank()) {
                mStatus = MilestoneStatus.valueOf(status);
            }
            MilestonePriority mPriority = null;
            if (priority != null && !priority.isBlank()) {
                mPriority = MilestonePriority.valueOf(priority);
            }

            return milestoneRepository.searchMilestones(projectId, search, mStatus, mPriority, ownerId, dateFrom, dateTo, pageable)
                    .map(this::mapToDto);
        } catch (Exception e) {
            log.error("Error searching milestones in project {}: ", projectId, e);
            throw e;
        }
    }

    @Override
    @Transactional(readOnly = true)
    public MilestoneStatsDto getMilestoneStats(Long projectId) {
        try {
            long total = milestoneRepository.countByProjectIdAndIsDeletedFalse(projectId);
            long completed = milestoneRepository.countByProjectIdAndStatusAndIsDeletedFalse(projectId, MilestoneStatus.COMPLETED);
            long pending = milestoneRepository.countByProjectIdAndStatusAndIsDeletedFalse(projectId, MilestoneStatus.PLANNED) +
                           milestoneRepository.countByProjectIdAndStatusAndIsDeletedFalse(projectId, MilestoneStatus.NOT_STARTED) +
                           milestoneRepository.countByProjectIdAndStatusAndIsDeletedFalse(projectId, MilestoneStatus.IN_PROGRESS) +
                           milestoneRepository.countByProjectIdAndStatusAndIsDeletedFalse(projectId, MilestoneStatus.ON_HOLD);
            long delayed = milestoneRepository.countDelayedMilestones(projectId);
            long upcoming = milestoneRepository.countUpcomingMilestones(projectId, LocalDate.now().plusDays(30));
            double averageCompletion = milestoneRepository.getAverageCompletionPercentage(projectId).orElse(0.0);

            return MilestoneStatsDto.builder()
                    .totalMilestones(total)
                    .completed(completed)
                    .pending(pending)
                    .delayed(delayed)
                    .upcoming(upcoming)
                    .averageCompletion(Math.round(averageCompletion * 10.0) / 10.0)
                    .build();
        } catch (Exception e) {
            log.error("Error fetching milestone stats in project {}: ", projectId, e);
            throw e;
        }
    }

    @Override
    @Transactional(readOnly = true)
    public List<MilestoneResponseDto> getMilestoneTimeline(Long projectId) {
        try {
            return milestoneRepository.findByProjectIdAndIsDeletedFalseOrderBySequenceNumberAscStartDateAsc(projectId).stream()
                    .map(this::mapToDto)
                    .collect(Collectors.toList());
        } catch (Exception e) {
            log.error("Error fetching milestone timeline for project {}: ", projectId, e);
            throw e;
        }
    }

    @Override
    @Transactional(readOnly = true)
    public List<MilestoneResponseDto> getMilestonesForCalendar(LocalDate start, LocalDate end) {
        try {
            return milestoneRepository.findByPlannedEndDateBetweenAndIsDeletedFalse(start, end).stream()
                    .map(this::mapToDto)
                    .collect(Collectors.toList());
        } catch (Exception e) {
            log.error("Error fetching milestones for calendar: ", e);
            throw e;
        }
    }

    private void checkWriteAccess() {
        String role = getCurrentUserRole();
        if (!Arrays.asList("ROLE_ADMIN", "ROLE_PROJECT_MANAGER").contains(role)) {
            throw new UnauthorizedException("You do not have permission to manage project milestones.");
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

    private void validateDatesWithinProject(Project project, LocalDate startDate, LocalDate plannedEndDate) {
        if (startDate != null && project.getStartDate() != null && startDate.isBefore(project.getStartDate())) {
            throw new BadRequestException("Milestone start date cannot be before project start date.");
        }
        if (plannedEndDate != null && project.getPlannedEndDate() != null && plannedEndDate.isAfter(project.getPlannedEndDate())) {
            throw new BadRequestException("Milestone end date cannot be after project planned end date.");
        }
    }

    private void sendNotification(Long userId, String title, String message, NotificationType type, Long referenceId) {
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

    private void recordActivity(Long entityId, String entityName, ActivityType activityType, String title, String description, Severity severity, String icon) {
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

    private String formatStatus(MilestoneStatus status) {
        if (status == null) return null;
        String[] words = status.name().toLowerCase().split("_");
        StringBuilder sb = new StringBuilder();
        for (String word : words) {
            if (!word.isEmpty()) {
                if (sb.length() > 0) sb.append(' ');
                sb.append(Character.toUpperCase(word.charAt(0))).append(word.substring(1));
            }
        }
        return sb.toString();
    }

    private String formatPriority(MilestonePriority priority) {
        if (priority == null) return null;
        String name = priority.name().toLowerCase();
        return Character.toUpperCase(name.charAt(0)) + name.substring(1);
    }

    private MilestoneResponseDto mapToDto(ProjectMilestone m) {
        return MilestoneResponseDto.builder()
                .id(m.getId())
                .milestoneCode(m.getMilestoneCode())
                .projectId(m.getProject().getId())
                .projectCode(m.getProject().getProjectCode())
                .projectName(m.getProject().getProjectName())
                .title(m.getTitle())
                .description(m.getDescription())
                .status(m.getStatus() != null ? m.getStatus().name() : null)
                .statusLabel(formatStatus(m.getStatus()))
                .priority(m.getPriority() != null ? m.getPriority().name() : null)
                .priorityLabel(formatPriority(m.getPriority()))
                .startDate(m.getStartDate())
                .plannedEndDate(m.getPlannedEndDate())
                .actualCompletionDate(m.getActualCompletionDate())
                .completionPercentage(m.getCompletionPercentage())
                .ownerEmployeeId(m.getOwner() != null ? m.getOwner().getId() : null)
                .ownerName(m.getOwner() != null ? m.getOwner().getFirstName() + " " + m.getOwner().getLastName() : null)
                .ownerProfilePhoto(m.getOwner() != null ? m.getOwner().getProfilePhoto() : null)
                .ownerDesignation(m.getOwner() != null ? m.getOwner().getDesignation() : null)
                .estimatedHours(m.getEstimatedHours())
                .actualHours(m.getActualHours())
                .sequenceNumber(m.getSequenceNumber())
                .createdAt(m.getCreatedAt())
                .updatedAt(m.getUpdatedAt())
                .createdBy(m.getCreatedBy())
                .build();
    }
}
