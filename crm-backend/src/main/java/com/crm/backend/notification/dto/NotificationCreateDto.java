package com.crm.backend.notification.dto;

import com.crm.backend.notification.enums.NotificationPriority;
import com.crm.backend.notification.enums.NotificationType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;



@Data
public class NotificationCreateDto {
    @NotBlank(message = "Title is required")
    private String title;

    @NotBlank(message = "Message is required")
    private String message;

    @NotNull(message = "Type is required")
    private NotificationType type;

    private String referenceType;
    
    private Long referenceId;

    @NotNull(message = "User ID is required")
    private Long userId;

    @NotNull(message = "Priority is required")
    private NotificationPriority priority;
}


