package com.crm.backend.hr.workqueue.repository;

import com.crm.backend.hr.workqueue.entity.HrWorkItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface HrWorkItemRepository extends JpaRepository<HrWorkItem, Long> {
    List<HrWorkItem> findByAssignedToIdOrderByCreatedAtDesc(Long assignedToId);
}
