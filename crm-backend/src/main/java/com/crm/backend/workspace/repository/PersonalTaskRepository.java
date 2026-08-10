package com.crm.backend.workspace.repository;

import com.crm.backend.workspace.entity.PersonalTask;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PersonalTaskRepository extends JpaRepository<PersonalTask, Long> {
    List<PersonalTask> findAllByUserIdOrderByOrderIndexAscCreatedAtDesc(Long userId);
}


