package com.crm.backend.note.dto;

import lombok.Data;
import java.time.LocalDateTime;


@Data
public class NoteResponseDto {
    private Long id;
    private String entityType;
    private Long entityId;
    private String title;
    private String content;
    private boolean isPinned;
    private String createdBy;
    private String updatedBy;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}


