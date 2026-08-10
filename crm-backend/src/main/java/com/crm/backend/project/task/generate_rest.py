import os

base_dir = r"c:\Users\Jeevan Patil\office projects\CRM\crm-system\crm-backend\src\main\java\com\crm\backend\project\task"

files = {
    "repository/ProjectTaskRepository.java": """package com.crm.backend.project.task.repository;

import com.crm.backend.project.task.entity.ProjectTask;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProjectTaskRepository extends JpaRepository<ProjectTask, Long> {
    List<ProjectTask> findByProjectIdAndIsDeletedFalse(Long projectId);
    
    @Query("SELECT COUNT(t) FROM ProjectTask t WHERE t.tenantId = :tenantId")
    long countByTenantId(Long tenantId);
}
""",
    "repository/ProjectTaskDependencyRepository.java": """package com.crm.backend.project.task.repository;

import com.crm.backend.project.task.entity.ProjectTaskDependency;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProjectTaskDependencyRepository extends JpaRepository<ProjectTaskDependency, Long> {
    List<ProjectTaskDependency> findByTaskId(Long taskId);
}
""",
    "repository/ProjectTaskChecklistRepository.java": """package com.crm.backend.project.task.repository;

import com.crm.backend.project.task.entity.ProjectTaskChecklist;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProjectTaskChecklistRepository extends JpaRepository<ProjectTaskChecklist, Long> {
    List<ProjectTaskChecklist> findByTaskIdOrderBySequenceNumberAsc(Long taskId);
}
""",
    "repository/ProjectTaskTimeLogRepository.java": """package com.crm.backend.project.task.repository;

import com.crm.backend.project.task.entity.ProjectTaskTimeLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProjectTaskTimeLogRepository extends JpaRepository<ProjectTaskTimeLog, Long> {
    List<ProjectTaskTimeLog> findByTaskId(Long taskId);
}
""",
    "dto/ProjectTaskDto.java": """package com.crm.backend.project.task.dto;

import com.crm.backend.project.task.entity.enums.*;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class ProjectTaskDto {
    private Long id;
    private String taskCode;
    private Long projectId;
    private Long milestoneId;
    private Long parentTaskId;
    private String title;
    private String description;
    private Long assignedToId;
    private ProjectTaskPriority priority;
    private ProjectTaskStatus status;
    private TaskType taskType;
    private Integer storyPoints;
    private BigDecimal estimatedHours;
    private BigDecimal actualHours;
    private LocalDate startDate;
    private LocalDate dueDate;
    private Integer completionPercentage;
}
""",
    "service/ProjectTaskService.java": """package com.crm.backend.project.task.service;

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
    public ProjectTask createTask(ProjectTaskDto dto, User currentUser) {
        Project project = projectRepository.findById(dto.getProjectId())
            .orElseThrow(() -> new RuntimeException("Project not found"));
            
        ProjectTask task = new ProjectTask();
        // Generate Task Code PT-00000X
        long count = projectTaskRepository.countByTenantId(currentUser.getTenant().getId());
        task.setTaskCode(String.format("PT-%06d", count + 1));
        
        task.setProject(project);
        task.setTitle(dto.getTitle());
        task.setDescription(dto.getDescription());
        task.setPriority(dto.getPriority());
        task.setStatus(dto.getStatus() != null ? dto.getStatus() : ProjectTaskStatus.TODO);
        task.setTaskType(dto.getTaskType());
        task.setEstimatedHours(dto.getEstimatedHours());
        task.setTenantId(currentUser.getTenant().getId());
        task.setCreatedBy(currentUser.getId());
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

        activityService.logActivity(EntityType.PROJECT_TASK, task.getId(), ActivityType.CREATE, 
            "Task created", currentUser.getId(), currentUser.getTenant().getId());
            
        return task;
    }

    @Transactional
    public ProjectTask updateTask(Long id, ProjectTaskDto dto, User currentUser) {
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
        
        task.setUpdatedBy(currentUser.getId());
        task = projectTaskRepository.save(task);

        activityService.logActivity(EntityType.PROJECT_TASK, task.getId(), ActivityType.UPDATE, 
            "Task updated", currentUser.getId(), currentUser.getTenant().getId());
            
        return task;
    }
    
    @Transactional
    public void updateChecklistCompletion(Long checklistId, boolean isCompleted, User currentUser) {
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
    public void logTime(Long taskId, BigDecimal hours, String description, User currentUser) {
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
    
    public List<ProjectTask> getProjectTasks(Long projectId) {
        return projectTaskRepository.findByProjectIdAndIsDeletedFalse(projectId);
    }
}
""",
    "controller/ProjectTaskController.java": """package com.crm.backend.project.task.controller;

import com.crm.backend.auth.entity.User;
import com.crm.backend.common.annotation.CurrentUser;
import com.crm.backend.project.task.dto.ProjectTaskDto;
import com.crm.backend.project.task.entity.ProjectTask;
import com.crm.backend.project.task.service.ProjectTaskService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/v1/projects/tasks")
@RequiredArgsConstructor
public class ProjectTaskController {

    private final ProjectTaskService projectTaskService;

    @PostMapping
    public ResponseEntity<ProjectTask> createTask(@RequestBody ProjectTaskDto dto, @CurrentUser User currentUser) {
        return ResponseEntity.ok(projectTaskService.createTask(dto, currentUser));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ProjectTask> updateTask(@PathVariable Long id, @RequestBody ProjectTaskDto dto, @CurrentUser User currentUser) {
        return ResponseEntity.ok(projectTaskService.updateTask(id, dto, currentUser));
    }

    @GetMapping("/project/{projectId}")
    public ResponseEntity<List<ProjectTask>> getProjectTasks(@PathVariable Long projectId) {
        return ResponseEntity.ok(projectTaskService.getProjectTasks(projectId));
    }
    
    @PutMapping("/checklist/{checklistId}/status")
    public ResponseEntity<Void> updateChecklistStatus(
            @PathVariable Long checklistId, 
            @RequestParam boolean isCompleted, 
            @CurrentUser User currentUser) {
        projectTaskService.updateChecklistCompletion(checklistId, isCompleted, currentUser);
        return ResponseEntity.ok().build();
    }
    
    @PostMapping("/{taskId}/time-log")
    public ResponseEntity<Void> logTime(
            @PathVariable Long taskId,
            @RequestParam BigDecimal hours,
            @RequestParam(required = false) String description,
            @CurrentUser User currentUser) {
        projectTaskService.logTime(taskId, hours, description, currentUser);
        return ResponseEntity.ok().build();
    }
}
"""
}

for filepath, content in files.items():
    with open(os.path.join(base_dir, filepath), "w") as f:
        f.write(content)

print("Generated Repositories, DTOs, Service, Controller")
