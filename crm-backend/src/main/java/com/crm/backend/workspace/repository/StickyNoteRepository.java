package com.crm.backend.workspace.repository;

import com.crm.backend.workspace.entity.StickyNote;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface StickyNoteRepository extends JpaRepository<StickyNote, Long> {
    List<StickyNote> findAllByUserId(Long userId);
}


