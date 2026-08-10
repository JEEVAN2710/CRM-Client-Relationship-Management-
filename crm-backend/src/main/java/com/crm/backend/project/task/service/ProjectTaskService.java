package com.crm.backend.project.task.service;

import com.crm.backend.util.SecurityUtils;
import com.crm.backend.activity.dto.RecordActivityRequest;

import com.crm.backend.activity.entity.ActivityType;
import com.crm.backend.activity.entity.EntityType;
import com.crm.backend.activity.service.ActivityService;
import com.crm.backend.auth.entity.User;
import com.crm.backend.auth.repository.UserRepository;
import com.crm.backend.notification.enums.NotificationType;
import com.crm.backend.notification.service.NotificationService;
import com.crm.backend.project.entity.Project;
import com.crm.backend.project.repository.ProjectRepository;
import com.crm.backend.project.task.dto.ProjectTaskDto;
import com.crm.backend.project.task.entity.*;
import com.crm.backend.project.task.entity.enums.ProjectTaskStatus;
import com.crm.backend.project.task.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ProjectTaskService {

    private final ProjectTaskRepository projectTaskRepository;
    private final ProjectTaskChecklistRepository checklistRepository;
    private final ProjectTaskTimeLogRepository timeLogRepository;
    private final ProjectRepository projectRepository;
    private final UserRepository userRepository;
    private final ActivityService activityService;
    private final NotificationService notificationService;

    @Transactional
    public ProjectTask createTask(ProjectTaskDto dto) {
        String email = SecurityUtils.getCurrentUsername();
        User currentUser = userRepository.findByEmail(email)
            .orElseThrow(() -> new RuntimeException("User not found"));
        Project project = projectRepository.findById(dto.getProjectId())
            .orElseThrow(() -> new RuntimeException("Project not found"));
            
        ProjectTask task = new ProjectTask();
        // Generate Task Code PT-00000X
        long count = projectTaskRepository.countByTenantId(1L);
        task.setTaskCode(String.format("PT-%06d", count + 1));
        
        task.setProject(project);
        task.setTitle(dto.getTitle());
        task.setDescription(dto.getDescription());
        task.setPriority(dto.getPriority());
        task.setStatus(dto.getStatus() != null ? dto.getStatus() : ProjectTaskStatus.TODO);
        task.setTaskType(dto.getTaskType());
        task.setEstimatedHours(dto.getEstimatedHours());
        task.setTenantId(1L);
        task.setCreatedBy(currentUser.getEmail());
        task.setAssignedBy(currentUser);
        
        if (dto.getParentTaskId() != null) {
            ProjectTask parent = projectTaskRepository.findById(dto.getParentTaskId())
                .orElseThrow(() -> new RuntimeException("Parent task not found"));
            task.setParentTask(parent);
        }
        
        if (dto.getAssignedToId() != null) {
            User assignedTo = userRepository.findById(dto.getAssignedToId())
                .orElseThrow(() -> new RuntimeException("User not found"));
            task.setAssignedTo(assignedTo);
        }

        task = projectTaskRepository.save(task);

        activityService.recordActivity(RecordActivityRequest.builder()
            .entityType(EntityType.PROJECT_TASK)
            .entityId(task.getId())
            .activityType(ActivityType.CREATE)
            .title("Task created")
            .performedByUserId(currentUser.getId())
            .build());
            
        return task;
    }

    @Transactional
    public ProjectTask updateTask(Long id, ProjectTaskDto dto) {
        String email = SecurityUtils.getCurrentUsername();
        User currentUser = userRepository.findByEmail(email)
            .orElseThrow(() -> new RuntimeException("User not found"));
        ProjectTask task = projectTaskRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Task not found"));
            
        task.setTitle(dto.getTitle());
        task.setDescription(dto.getDescription());
        
        if (dto.getStatus() != null && task.getStatus() != dto.getStatus()) {
            task.setStatus(dto.getStatus());
            if (dto.getStatus() == ProjectTaskStatus.DONE) {
                task.setCompletedDate(LocalDateTime.now());
                task.setCompletionPercentage(100);
            }
        }
        
        task.setUpdatedBy(currentUser.getEmail());
        task = projectTaskRepository.save(task);

        activityService.recordActivity(RecordActivityRequest.builder()
            .entityType(EntityType.PROJECT_TASK)
            .entityId(task.getId())
            .activityType(ActivityType.UPDATE)
            .title("Task updated")
            .performedByUserId(currentUser.getId())
            .build());
            
        return task;
    }
    
    @Transactional
    public void updateChecklistCompletion(Long checklistId, boolean isCompleted) {
        String email = SecurityUtils.getCurrentUsername();
        User currentUser = userRepository.findByEmail(email)
            .orElseThrow(() -> new RuntimeException("User not found"));
        ProjectTaskChecklist checklist = checklistRepository.findById(checklistId)
            .orElseThrow(() -> new RuntimeException("Checklist not found"));
        checklist.setIsCompleted(isCompleted);
        checklistRepository.save(checklist);
        
        // Update task completion percentage
        ProjectTask task = checklist.getTask();
        List<ProjectTaskChecklist> allItems = checklistRepository.findByTaskIdOrderBySequenceNumberAsc(task.getId());
        if (!allItems.isEmpty()) {
            long completedCount = allItems.stream().filter(ProjectTaskChecklist::getIsCompleted).count();
            int percentage = (int) ((completedCount * 100) / allItems.size());
            task.setCompletionPercentage(percentage);
            projectTaskRepository.save(task);
        }
    }
    
    @Transactional
    public void logTime(Long taskId, BigDecimal hours, String description) {
        String email = SecurityUtils.getCurrentUsername();
        User currentUser = userRepository.findByEmail(email)
            .orElseThrow(() -> new RuntimeException("User not found"));
        ProjectTask task = projectTaskRepository.findById(taskId)
            .orElseThrow(() -> new RuntimeException("Task not found"));
            
        ProjectTaskTimeLog log = new ProjectTaskTimeLog();
        log.setTask(task);
        log.setUser(currentUser);
        log.setManualHours(hours);
        log.setDescription(description);
        timeLogRepository.save(log);
        
        BigDecimal currentActual = task.getActualHours() != null ? task.getActualHours() : BigDecimal.ZERO;
        task.setActualHours(currentActual.add(hours));
        projectTaskRepository.save(task);
    }
    
    public List<ProjectTaskDto> getProjectTasks(Long projectId) {
        List<ProjectTask> tasks = projectTaskRepository.findByProjectIdAndIsDeletedFalse(projectId);
        return tasks.stream().map(this::mapToDto).collect(java.util.stream.Collectors.toList());
    }

    private ProjectTaskDto mapToDto(ProjectTask task) {
        ProjectTaskDto dto = new ProjectTaskDto();
        dto.setId(task.getId());
        dto.setTaskCode(task.getTaskCode());
        dto.setProjectId(task.getProject() != null ? task.getProject().getId() : null);
        dto.setMilestoneId(task.getMilestone() != null ? task.getMilestone().getId() : null);
        dto.setParentTaskId(task.getParentTask() != null ? task.getParentTask().getId() : null);
        dto.setTitle(task.getTitle());
        dto.setDescription(task.getDescription());
        dto.setAssignedToId(task.getAssignedTo() != null ? task.getAssignedTo().getId() : null);
        dto.setPriority(task.getPriority());
        dto.setStatus(task.getStatus());
        dto.setTaskType(task.getTaskType());
        dto.setStoryPoints(task.getStoryPoints());
        dto.setEstimatedHours(task.getEstimatedHours());
        dto.setActualHours(task.getActualHours());
        dto.setStartDate(task.getStartDate());
        dto.setDueDate(task.getDueDate());
        dto.setCompletionPercentage(task.getCompletionPercentage());
        return dto;
    }
}
