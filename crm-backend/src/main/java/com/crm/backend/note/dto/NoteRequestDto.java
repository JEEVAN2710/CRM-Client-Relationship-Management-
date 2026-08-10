package com.crm.backend.note.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;


@Data
public class NoteRequestDto {
    @NotBlank(message = "Title is mandatory")
    private String title;

    @NotBlank(message = "Content is mandatory")
    private String content;

    private String entityType;
    private Long entityId;
}


