package com.crm.backend.hr.workqueue.repository;

import com.crm.backend.hr.workqueue.entity.HrTask;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface HrTaskRepository extends JpaRepository<HrTask, Long> {

    @Query("SELECT t FROM HrTask t WHERE t.isDeleted = false AND (t.assignee IS NULL OR t.assignee.isDeleted = false)")
    List<HrTask> findAllActive();
}
