package com.crm.backend.activity.service;

import com.crm.backend.activity.dto.ActivityResponse;
import com.crm.backend.activity.dto.RecordActivityRequest;
import com.crm.backend.activity.entity.Activity;
import com.crm.backend.activity.entity.EntityType;
import com.crm.backend.activity.mapper.ActivityMapper;
import com.crm.backend.activity.repository.ActivityRepository;
import com.crm.backend.common.PageResponse;
import com.crm.backend.auth.repository.UserRepository;
import com.crm.backend.auth.entity.Role;
import com.crm.backend.auth.entity.User;
import jakarta.persistence.criteria.Predicate;
import com.crm.backend.common.service.BusinessCodeGeneratorService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service("activityService")
@RequiredArgsConstructor
@Slf4j
public class ActivityServiceImpl implements ActivityService {

    private final ActivityRepository activityRepository;
    private final ActivityMapper activityMapper;
    private final UserRepository userRepository;
    private final @org.springframework.context.annotation.Lazy BusinessCodeGeneratorService businessCodeGeneratorService;

    private User getCurrentAuthenticatedUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.getName() != null && !authentication.getName().equals("anonymousUser")) {
            return userRepository.findByEmail(authentication.getName()).orElse(null);
        }
        return null; // For automated system events
    }



    @Override
    @Transactional(propagation = org.springframework.transaction.annotation.Propagation.REQUIRES_NEW)
    public void recordActivity(RecordActivityRequest request) {
        log.debug("Recording activity for {} {}", request.getEntityType(), request.getEntityId());
        try {
            Activity activity = activityMapper.toEntity(request);
            activity.setActivityCode(businessCodeGeneratorService.generateTempCode());
            
            // If user isn't provided, try to extract from context
            if (activity.getPerformedByUserId() == null) {
                User currentUser = getCurrentAuthenticatedUser();
                if (currentUser != null) {
                    activity.setPerformedByUserId(currentUser.getId());
                    activity.setPerformedByUserName(currentUser.getFirstName() + " " + currentUser.getLastName());
                } else {
                    activity.setPerformedByUserName("System");
                }
            }

            Activity savedActivity = activityRepository.saveAndFlush(activity);
            businessCodeGeneratorService.assignActivityCode(savedActivity);
        } catch (Exception e) {
            log.error("Failed to record activity: {}", e.getMessage());
            // We catch exception so that main business logic doesn't rollback if timeline fails
        }
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<ActivityResponse> getAllActivities(Pageable pageable) {
        User currentUser = getCurrentAuthenticatedUser();
        Page<Activity> page = activityRepository.findAll((root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            if (currentUser != null) {
                if (currentUser.getRole() == Role.ADMIN) {
                    // all activities
                } else if (currentUser.getRole() == Role.HR_MANAGER || currentUser.getRole() == Role.HR_EXECUTIVE) {
                    predicates.add(root.get("entityType").in(EntityType.EMPLOYEE, EntityType.HR_WORK_QUEUE));
                } else if (currentUser.getRole() == Role.CRM_MANAGER || currentUser.getRole() == Role.SALES || currentUser.getRole() == Role.SUPPORT) {
                    predicates.add(cb.not(root.get("entityType").in(EntityType.EMPLOYEE, EntityType.HR_WORK_QUEUE)));
                    if (currentUser.getRole() == Role.SALES) {
                        predicates.add(cb.equal(root.get("performedByUserId"), currentUser.getId()));
                    }
                }
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        }, pageable);
        
        return mapToPageResponse(page);
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<ActivityResponse> getRecentActivities(int limit) {
        Pageable pageable = PageRequest.of(0, limit, Sort.by(Sort.Direction.DESC, "createdAt"));
        return getAllActivities(pageable);
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<ActivityResponse> getEntityActivities(EntityType entityType, Long entityId, Pageable pageable) {
        // If a user can reach the entity detail page, they are assumed to have access to its timeline.
        Page<Activity> page = activityRepository.findByEntityTypeAndEntityIdOrderByCreatedAtDesc(entityType, entityId, pageable);
        return mapToPageResponse(page);
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<ActivityResponse> getUserActivities(Long userId, Pageable pageable) {
        Page<Activity> page = activityRepository.findByPerformedByUserIdOrderByCreatedAtDesc(userId, pageable);
        return mapToPageResponse(page);
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<ActivityResponse> searchActivities(String queryStr, String entityType, String activityType, String severity, Pageable pageable) {
        User currentUser = getCurrentAuthenticatedUser();
        Page<Activity> page = activityRepository.findAll((root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            
            if (currentUser != null) {
                if (currentUser.getRole() == Role.ADMIN) {
                    // all activities
                } else if (currentUser.getRole() == Role.HR_MANAGER || currentUser.getRole() == Role.HR_EXECUTIVE) {
                    predicates.add(root.get("entityType").in(EntityType.EMPLOYEE, EntityType.HR_WORK_QUEUE));
                } else if (currentUser.getRole() == Role.CRM_MANAGER || currentUser.getRole() == Role.SALES || currentUser.getRole() == Role.SUPPORT) {
                    predicates.add(cb.not(root.get("entityType").in(EntityType.EMPLOYEE, EntityType.HR_WORK_QUEUE)));
                    if (currentUser.getRole() == Role.SALES) {
                        predicates.add(cb.equal(root.get("performedByUserId"), currentUser.getId()));
                    }
                }
            }
            
            if (queryStr != null && !queryStr.trim().isEmpty()) {
                String likePattern = "%" + queryStr.toLowerCase() + "%";
                Predicate titleLike = cb.like(cb.lower(root.get("title")), likePattern);
                Predicate descLike = cb.like(cb.lower(root.get("description")), likePattern);
                predicates.add(cb.or(titleLike, descLike));
            }
            
            if (entityType != null && !entityType.trim().isEmpty()) {
                predicates.add(cb.equal(root.get("entityType"), EntityType.valueOf(entityType.toUpperCase())));
            }
            
            if (activityType != null && !activityType.trim().isEmpty()) {
                predicates.add(cb.equal(root.get("activityType"), com.crm.backend.activity.entity.ActivityType.valueOf(activityType.toUpperCase())));
            }
            
            if (severity != null && !severity.trim().isEmpty()) {
                predicates.add(cb.equal(root.get("severity"), com.crm.backend.activity.entity.Severity.valueOf(severity.toUpperCase())));
            }
            
            return cb.and(predicates.toArray(new Predicate[0]));
        }, pageable);
        
        return mapToPageResponse(page);
    }

    private PageResponse<ActivityResponse> mapToPageResponse(Page<Activity> page) {
        List<ActivityResponse> content = page.getContent().stream()
                .map(activityMapper::toResponse)
                .toList();
        
        return PageResponse.<ActivityResponse>builder()
                .content(content)
                .pageNumber(page.getNumber())
                .pageSize(page.getSize())
                .totalElements(page.getTotalElements())
                .totalPages(page.getTotalPages())
                .isLast(page.isLast())
                .build();
    }
}


