package com.crm.backend.workspace.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class StickyNoteDto {
    private Long id;
    
    @NotBlank(message = "Title is mandatory")
    private String title;
    
    private String content;
    private String color;
    private Integer positionX;
    private Integer positionY;
    private Integer width;
    private Integer height;
    private Boolean isPinned;
    private Boolean isArchived;
    private LocalDateTime reminderAt;
}


