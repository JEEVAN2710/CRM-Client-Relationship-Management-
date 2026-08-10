package com.crm.backend.note.mapper;

import com.crm.backend.note.dto.NoteRequestDto;
import com.crm.backend.note.dto.NoteResponseDto;
import com.crm.backend.note.entity.Note;
import org.springframework.stereotype.Component;

@Component
public class NoteMapper {

    public Note toEntity(NoteRequestDto dto) {
        if (dto == null) {
            return null;
        }
        return Note.builder()
                .title(dto.getTitle())
                .content(dto.getContent())
                .entityType(dto.getEntityType())
                .entityId(dto.getEntityId())
                .build();
    }

    public NoteResponseDto toDto(Note note) {
        if (note == null) {
            return null;
        }
        NoteResponseDto dto = new NoteResponseDto();
        dto.setId(note.getId());
        dto.setEntityType(note.getEntityType());
        dto.setEntityId(note.getEntityId());
        dto.setTitle(note.getTitle());
        dto.setContent(note.getContent());
        dto.setPinned(note.isPinned());
        dto.setCreatedBy(note.getCreatedBy());
        dto.setUpdatedBy(note.getUpdatedBy());
        dto.setCreatedAt(note.getCreatedAt());
        dto.setUpdatedAt(note.getUpdatedAt());
        return dto;
    }
}


