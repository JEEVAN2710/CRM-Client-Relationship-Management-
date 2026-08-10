package com.crm.backend.hr.workqueue.controller;

import com.crm.backend.auth.entity.User;
import com.crm.backend.auth.repository.UserRepository;
import com.crm.backend.hr.employee.entity.Employee;
import com.crm.backend.hr.employee.repository.EmployeeRepository;
import com.crm.backend.hr.workqueue.dto.HrTaskCreateDto;
import com.crm.backend.hr.workqueue.dto.HrTaskDto;
import com.crm.backend.hr.workqueue.enums.HrTaskStatus;
import com.crm.backend.hr.workqueue.service.HrTaskService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

import com.crm.backend.hr.workqueue.dto.HrTaskUpdateDto;

@RestController
@RequestMapping("/api/hr/tasks")
@RequiredArgsConstructor
public class HrTaskController {

    private final HrTaskService hrTaskService;
    private final UserRepository userRepository;
    private final EmployeeRepository employeeRepository;

    private Long getCurrentEmployeeId() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        Long userId = userRepository.findByEmail(email)
                .map(User::getId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return employeeRepository.findByUserIdAndIsDeletedFalse(userId)
                .map(Employee::getId)
                .orElseThrow(() -> new RuntimeException("Employee profile not found"));
    }

    @PostMapping
    public ResponseEntity<HrTaskDto> createTask(@RequestBody HrTaskCreateDto dto) {
        return ResponseEntity.ok(hrTaskService.createTask(dto, getCurrentEmployeeId()));
    }

    @GetMapping
    public ResponseEntity<List<HrTaskDto>> getAllTasks() {
        return ResponseEntity.ok(hrTaskService.getAllTasks());
    }

    @PutMapping("/{id}")
    public ResponseEntity<HrTaskDto> updateTask(@PathVariable Long id, @RequestBody HrTaskUpdateDto dto) {
        return ResponseEntity.ok(hrTaskService.updateTask(id, dto));
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<HrTaskDto> updateTaskStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
        String statusStr = body.get("status");
        HrTaskStatus status = HrTaskStatus.valueOf(statusStr.toUpperCase());
        return ResponseEntity.ok(hrTaskService.updateTaskStatus(id, status));
    }
}
// Trigger restart
