package com.crm.backend.activity.service;

import com.crm.backend.activity.dto.ActivityResponse;
import com.crm.backend.activity.dto.RecordActivityRequest;
import com.crm.backend.activity.entity.EntityType;
import com.crm.backend.common.PageResponse;
import org.springframework.data.domain.Pageable;

public interface ActivityService {
    
    void recordActivity(RecordActivityRequest request);
    
    PageResponse<ActivityResponse> getAllActivities(Pageable pageable);
    
    PageResponse<ActivityResponse> getRecentActivities(int limit);
    
    PageResponse<ActivityResponse> getEntityActivities(EntityType entityType, Long entityId, Pageable pageable);
    
    PageResponse<ActivityResponse> getUserActivities(Long userId, Pageable pageable);
    
    PageResponse<ActivityResponse> searchActivities(String query, String entityType, String activityType, String severity, Pageable pageable);
}


