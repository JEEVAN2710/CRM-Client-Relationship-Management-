package com.crm.backend.workspace.dto;

import com.crm.backend.workspace.entity.TaskPriority;
import com.crm.backend.workspace.entity.TaskStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDate;

@Data
public class PersonalTaskDto {
    private Long id;
    
    @NotBlank(message = "Title is mandatory")
    private String title;
    
    private String description;
    
    @NotNull(message = "Priority is mandatory")
    private TaskPriority priority;
    
    @NotNull(message = "Status is mandatory")
    private TaskStatus status;
    
    private LocalDate dueDate;
    
    private Integer orderIndex;
}


