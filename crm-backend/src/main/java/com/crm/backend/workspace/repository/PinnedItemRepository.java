package com.crm.backend.workspace.repository;

import com.crm.backend.workspace.entity.PinnedItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PinnedItemRepository extends JpaRepository<PinnedItem, Long> {
    List<PinnedItem> findAllByUserId(Long userId);
}


