package com.crm.backend.hr.workqueue.service;

import com.crm.backend.hr.employee.entity.Employee;
import com.crm.backend.hr.employee.repository.EmployeeRepository;
import com.crm.backend.hr.workqueue.dto.HrTaskCreateDto;
import com.crm.backend.hr.workqueue.dto.HrTaskDto;
import com.crm.backend.hr.workqueue.entity.HrTask;
import com.crm.backend.hr.workqueue.enums.HrTaskStatus;
import com.crm.backend.hr.workqueue.repository.HrTaskRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

import com.crm.backend.common.websocket.RealtimeEventPublisher;

import com.crm.backend.hr.workqueue.dto.HrTaskUpdateDto;

@Service
@RequiredArgsConstructor
public class HrTaskService {

    private final HrTaskRepository hrTaskRepository;
    private final EmployeeRepository employeeRepository;
    private final RealtimeEventPublisher realtimeEventPublisher;

    public HrTaskDto createTask(HrTaskCreateDto dto, Long currentEmployeeId) {
        Long targetEmployeeId = dto.getAssigneeId() != null ? dto.getAssigneeId() : currentEmployeeId;
        Employee assignee = employeeRepository.findById(targetEmployeeId)
                .orElseThrow(() -> new RuntimeException("Employee not found"));

        HrTask task = HrTask.builder()
                .title(dto.getTitle())
                .taskType(dto.getTaskType() != null ? dto.getTaskType() : "Task")
                .status(HrTaskStatus.PENDING)
                .priority(dto.getPriority())
                .assignee(assignee)
                .build();

        HrTask saved = hrTaskRepository.save(task);
        HrTaskDto result = mapToDto(saved);
        realtimeEventPublisher.publishEvent("/topic/hr-tasks", "TASK_CREATED", result);
        return result;
    }

    public List<HrTaskDto> getAllTasks() {
        return hrTaskRepository.findAllActive().stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    public HrTaskDto updateTask(Long id, HrTaskUpdateDto dto) {
        HrTask task = hrTaskRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Task not found"));

        if (dto.getTitle() != null && !dto.getTitle().isBlank()) task.setTitle(dto.getTitle());
        if (dto.getTaskType() != null) task.setTaskType(dto.getTaskType());
        if (dto.getPriority() != null) task.setPriority(dto.getPriority());
        if (dto.getStatus() != null) task.setStatus(dto.getStatus());
        if (dto.getAssigneeId() != null) {
            Employee assignee = employeeRepository.findById(dto.getAssigneeId()).orElse(null);
            if (assignee != null) task.setAssignee(assignee);
        }

        HrTask saved = hrTaskRepository.save(task);
        HrTaskDto result = mapToDto(saved);
        realtimeEventPublisher.publishEvent("/topic/hr-tasks", "TASK_UPDATED", result);
        return result;
    }

    public HrTaskDto updateTaskStatus(Long id, HrTaskStatus status) {
        HrTask task = hrTaskRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Task not found"));
        task.setStatus(status);
        HrTask saved = hrTaskRepository.save(task);
        HrTaskDto result = mapToDto(saved);
        realtimeEventPublisher.publishEvent("/topic/hr-tasks", "TASK_STATUS_UPDATED", result);
        return result;
    }

    private HrTaskDto mapToDto(HrTask task) {
        HrTaskDto dto = new HrTaskDto();
        dto.setId(task.getId());
        dto.setTitle(task.getTitle());
        dto.setTaskType(task.getTaskType());
        dto.setStatus(task.getStatus());
        dto.setPriority(task.getPriority());
        try {
            if (task.getAssignee() != null && task.getAssignee().getFirstName() != null && !task.getAssignee().isDeleted()) {
                dto.setAssigneeId(task.getAssignee().getId());
                dto.setAssigneeName(task.getAssignee().getFirstName() + " " + task.getAssignee().getLastName());
            } else {
                dto.setAssigneeName("Unassigned");
            }
        } catch (Exception e) {
            dto.setAssigneeName("Unassigned");
        }
        return dto;
    }
}
