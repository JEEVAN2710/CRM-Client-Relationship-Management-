package com.crm.backend.hr.leave.controller;

import com.crm.backend.auth.entity.User;
import com.crm.backend.auth.repository.UserRepository;
import com.crm.backend.hr.leave.entity.LeaveRequest;
import com.crm.backend.hr.leave.repository.LeaveRequestRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import java.util.List;
import java.util.Map;
import java.util.HashMap;

@RestController("hrLeaveDebugController")
@RequestMapping("/api/debug")
@RequiredArgsConstructor
public class DebugController {

    private final UserRepository userRepository;
    private final LeaveRequestRepository leaveRequestRepository;

    @GetMapping("/info")
    public ResponseEntity<Map<String, Object>> getDebugInfo() {
        Map<String, Object> response = new HashMap<>();
        List<User> users = userRepository.findAll();
        List<LeaveRequest> requests = leaveRequestRepository.findAll();
        
        response.put("users", users.stream().map(u -> Map.of("email", u.getEmail(), "role", u.getRole().name())).toList());
        
        response.put("requests", requests.stream().map(r -> Map.of(
            "id", r.getId(),
            "status", r.getStatus().name(),
            "managerId", r.getManager() != null ? r.getManager().getId() : "null",
            "hrId", r.getHr() != null ? r.getHr().getId() : "null"
        )).toList());

        return ResponseEntity.ok(response);
    }
}

