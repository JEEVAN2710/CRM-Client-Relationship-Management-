package com.crm.backend.activity.dto;

import com.crm.backend.activity.entity.ActivityType;
import com.crm.backend.activity.entity.EntityType;
import com.crm.backend.activity.entity.Severity;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ActivityResponse {
    private Long id;
    private String activityCode;
    private EntityType entityType;
    private Long entityId;
    private String entityName;
    private ActivityType activityType;
    private String title;
    private String description;
    private Long performedByUserId;
    private String performedByUserName;
    private Severity severity;
    private String icon;
    private Map<String, Object> metadata;
    private LocalDateTime createdAt;
}


