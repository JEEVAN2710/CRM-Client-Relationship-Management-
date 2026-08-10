package com.crm.backend.note.repository;

import com.crm.backend.note.entity.Note;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;


@Repository
public interface NoteRepository extends JpaRepository<Note, Long> {
    List<Note> findByEntityTypeAndEntityId(String entityType, Long entityId);
    List<Note> findByEntityTypeAndEntityIdOrderByIsPinnedDescCreatedAtDesc(String entityType, Long entityId);
}


