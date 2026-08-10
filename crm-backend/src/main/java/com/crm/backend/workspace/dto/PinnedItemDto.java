package com.crm.backend.workspace.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class PinnedItemDto {
    private Long id;
    
    @NotBlank(message = "Entity type is mandatory")
    private String entityType;
    
    @NotNull(message = "Entity ID is mandatory")
    private Long entityId;
}


