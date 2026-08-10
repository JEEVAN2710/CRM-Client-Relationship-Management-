package com.crm.backend.notification.dto;

import com.crm.backend.notification.enums.NotificationPriority;
import com.crm.backend.notification.enums.NotificationType;
import lombok.Data;

import java.time.LocalDateTime;


@Data
public class NotificationResponseDto {
    private Long id;
    private String title;
    private String message;
    private NotificationType type;
    private String referenceType;
    private Long referenceId;
    private Long userId;
    private NotificationPriority priority;
    private boolean isRead;
    private LocalDateTime createdAt;
}


