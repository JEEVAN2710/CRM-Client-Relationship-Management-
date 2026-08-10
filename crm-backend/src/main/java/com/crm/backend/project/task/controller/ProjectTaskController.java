package com.crm.backend.project.task.controller;

import com.crm.backend.auth.entity.User;
import com.crm.backend.auth.entity.User;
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
    public ResponseEntity<ProjectTask> createTask(@RequestBody ProjectTaskDto dto) {
        return ResponseEntity.ok(projectTaskService.createTask(dto));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ProjectTask> updateTask(@PathVariable Long id, @RequestBody ProjectTaskDto dto) {
        return ResponseEntity.ok(projectTaskService.updateTask(id, dto));
    }

    @GetMapping("/project/{projectId}")
    public ResponseEntity<List<ProjectTaskDto>> getProjectTasks(@PathVariable Long projectId) {
        return ResponseEntity.ok(projectTaskService.getProjectTasks(projectId));
    }
    
    @PutMapping("/checklist/{checklistId}/status")
    public ResponseEntity<Void> updateChecklistStatus(
            @PathVariable Long checklistId, 
            @RequestParam boolean isCompleted) {
        projectTaskService.updateChecklistCompletion(checklistId, isCompleted);
        return ResponseEntity.ok().build();
    }
    
    @PostMapping("/{taskId}/time-log")
    public ResponseEntity<Void> logTime(
            @PathVariable Long taskId,
            @RequestParam BigDecimal hours,
            @RequestParam(required = false) String description) {
        projectTaskService.logTime(taskId, hours, description);
        return ResponseEntity.ok().build();
    }
}
