package com.crm.backend.activity.service;

import org.springframework.stereotype.Service;
import lombok.extern.slf4j.Slf4j;

@Service
@Slf4j
public class ActivityLogService {
    
    public void logActivity(Long userId, String action, String description) {
        log.info("Activity: User {} performed {} - {}", userId, action, description);
    }
}
