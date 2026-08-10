package com.crm.backend.note.service;

import com.crm.backend.note.dto.NoteRequestDto;
import com.crm.backend.note.dto.NoteResponseDto;
import com.crm.backend.note.entity.Note;
import com.crm.backend.note.mapper.NoteMapper;
import com.crm.backend.note.repository.NoteRepository;
import com.crm.backend.auth.repository.UserRepository;
import com.crm.backend.auth.entity.User;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class NoteService {

    private final NoteRepository noteRepository;
    private final NoteMapper noteMapper;
    private final UserRepository userRepository;

    private Long getCurrentUserId() {
        try {
            String email = SecurityContextHolder.getContext().getAuthentication().getName();
            return userRepository.findByEmail(email).map(User::getId).orElse(1L);
        } catch (Exception e) {
            return 1L;
        }
    }

    @Transactional
    public NoteResponseDto createNote(NoteRequestDto requestDto) {
        try {
            Note note = noteMapper.toEntity(requestDto);
            note.setCreatedBy(String.valueOf(getCurrentUserId()));
            Note savedNote = noteRepository.save(note);
            return noteMapper.toDto(savedNote);
        } catch (Exception e) {
            log.error("Error creating note", e);
            throw new RuntimeException("Failed to create note", e);
        }
    }

    @Transactional
    public NoteResponseDto updateNote(Long id, NoteRequestDto requestDto) {
        Note note = noteRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Note not found"));
                
        String currentUserId = String.valueOf(getCurrentUserId());
        if (!note.getCreatedBy().equals(currentUserId)) {
            throw new RuntimeException("You can only edit your own notes");
        }

        note.setTitle(requestDto.getTitle());
        note.setContent(requestDto.getContent());
        note.setUpdatedBy(currentUserId);
        
        return noteMapper.toDto(noteRepository.save(note));
    }

    @Transactional
    public void deleteNote(Long id) {
        Note note = noteRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Note not found"));
                
        String currentUserId = String.valueOf(getCurrentUserId());
        if (!note.getCreatedBy().equals(currentUserId)) {
            throw new RuntimeException("You can only delete your own notes");
        }
        
        noteRepository.delete(note);
    }

    @Transactional
    public NoteResponseDto pinNote(Long id, boolean isPinned) {
        Note note = noteRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Note not found"));
        note.setPinned(isPinned);
        note.setUpdatedBy(String.valueOf(getCurrentUserId()));
        return noteMapper.toDto(noteRepository.save(note));
    }

    @Transactional(readOnly = true)
    public List<NoteResponseDto> getNotesByEntity(String entityType, Long entityId) {
        List<Note> notes = noteRepository.findByEntityTypeAndEntityIdOrderByIsPinnedDescCreatedAtDesc(entityType, entityId);
        return notes.stream().map(noteMapper::toDto).collect(Collectors.toList());
    }
}
