package com.crm.backend.activity.mapper;

import com.crm.backend.activity.dto.ActivityResponse;
import com.crm.backend.activity.dto.RecordActivityRequest;
import com.crm.backend.activity.entity.Activity;
import org.springframework.stereotype.Component;

@Component
public class ActivityMapper {

    public Activity toEntity(RecordActivityRequest request) {
        if (request == null) return null;
        
        return Activity.builder()
                .entityType(request.getEntityType())
                .entityId(request.getEntityId())
                .entityName(request.getEntityName())
                .activityType(request.getActivityType())
                .title(request.getTitle())
                .description(request.getDescription())
                .performedByUserId(request.getPerformedByUserId())
                .performedByUserName(request.getPerformedByUserName())
                .severity(request.getSeverity())
                .icon(request.getIcon())
                .metadata(request.getMetadata())
                .build();
    }

    public ActivityResponse toResponse(Activity activity) {
        if (activity == null) return null;

        return ActivityResponse.builder()
                .id(activity.getId())
                .activityCode(activity.getActivityCode())
                .entityType(activity.getEntityType())
                .entityId(activity.getEntityId())
                .entityName(activity.getEntityName())
                .activityType(activity.getActivityType())
                .title(activity.getTitle())
                .description(activity.getDescription())
                .performedByUserId(activity.getPerformedByUserId())
                .performedByUserName(activity.getPerformedByUserName())
                .severity(activity.getSeverity())
                .icon(activity.getIcon())
                .metadata(activity.getMetadata())
                .createdAt(activity.getCreatedAt())
                .build();
    }
}


