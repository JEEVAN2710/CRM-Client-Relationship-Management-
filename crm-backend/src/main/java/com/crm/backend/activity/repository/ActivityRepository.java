package com.crm.backend.activity.repository;

import com.crm.backend.activity.entity.Activity;
import com.crm.backend.activity.entity.EntityType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

@Repository
public interface ActivityRepository extends JpaRepository<Activity, Long>, JpaSpecificationExecutor<Activity> {
    
    boolean existsByActivityCode(String activityCode);
    
    Page<Activity> findByEntityTypeAndEntityIdOrderByCreatedAtDesc(EntityType entityType, Long entityId, Pageable pageable);
    
    Page<Activity> findByPerformedByUserIdOrderByCreatedAtDesc(Long userId, Pageable pageable);
}


