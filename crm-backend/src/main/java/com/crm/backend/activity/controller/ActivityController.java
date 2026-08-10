package com.crm.backend.activity.controller;

import com.crm.backend.activity.dto.ActivityResponse;
import com.crm.backend.activity.entity.EntityType;
import com.crm.backend.activity.service.ActivityService;
import com.crm.backend.common.ApiResponse;
import com.crm.backend.common.PageResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/activities")
@RequiredArgsConstructor
@Tag(name = "Activity Timeline", description = "Endpoints for viewing activity timelines across the CRM")
public class ActivityController {

    private final ActivityService activityService;

    @GetMapping
    @Operation(summary = "Get all activities", description = "Retrieves a paginated list of all activities based on user role")
    public ResponseEntity<ApiResponse<PageResponse<ActivityResponse>>> getAllActivities(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String direction) {
        
        Sort sort = Sort.by(Sort.Direction.fromString(direction), sortBy);
        Pageable pageable = PageRequest.of(page, size, sort);
        PageResponse<ActivityResponse> activities = activityService.getAllActivities(pageable);
        
        return ResponseEntity.ok(ApiResponse.success("Activities search fetched successfully", activities));
    }

    @GetMapping("/recent")
    @Operation(summary = "Get recent activities", description = "Retrieves the 10 most recent activities for the dashboard")
    public ResponseEntity<ApiResponse<PageResponse<ActivityResponse>>> getRecentActivities(
            @RequestParam(defaultValue = "10") int limit) {
        PageResponse<ActivityResponse> activities = activityService.getRecentActivities(limit);
        return ResponseEntity.ok(ApiResponse.success("Recent activities fetched successfully", activities));
    }

    @GetMapping("/entity/{entityType}/{entityId}")
    @Operation(summary = "Get activities by entity", description = "Retrieves activities related to a specific entity (e.g., LEAD 123)")
    public ResponseEntity<ApiResponse<PageResponse<ActivityResponse>>> getEntityActivities(
            @PathVariable String entityType,
            @PathVariable Long entityId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        PageResponse<ActivityResponse> activities = activityService.getEntityActivities(EntityType.valueOf(entityType.toUpperCase()), entityId, pageable);
        
        return ResponseEntity.ok(ApiResponse.success("Entity activities fetched successfully", activities));
    }

    @GetMapping("/user/{userId}")
    @Operation(summary = "Get activities by user", description = "Retrieves activities performed by a specific user")
    public ResponseEntity<ApiResponse<PageResponse<ActivityResponse>>> getUserActivities(
            @PathVariable Long userId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        PageResponse<ActivityResponse> activities = activityService.getUserActivities(userId, pageable);
        
        return ResponseEntity.ok(ApiResponse.success("User activities fetched successfully", activities));
    }

    @GetMapping("/search")
    @Operation(summary = "Search activities", description = "Searches activities by query, type, and severity")
    public ResponseEntity<ApiResponse<PageResponse<ActivityResponse>>> searchActivities(
            @RequestParam(required = false) String query,
            @RequestParam(required = false) String entityType,
            @RequestParam(required = false) String activityType,
            @RequestParam(required = false) String severity,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        PageResponse<ActivityResponse> activities = activityService.searchActivities(query, entityType, activityType, severity, pageable);
        
        return ResponseEntity.ok(ApiResponse.success("Search results fetched successfully", activities));
    }
}


