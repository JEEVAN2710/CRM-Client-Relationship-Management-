package com.crm.backend.notification.mapper;

import com.crm.backend.notification.dto.NotificationCreateDto;
import com.crm.backend.notification.dto.NotificationResponseDto;
import com.crm.backend.notification.entity.Notification;
import org.springframework.stereotype.Component;

@Component
public class NotificationMapper {

    public Notification toEntity(NotificationCreateDto dto) {
        if (dto == null) return null;
        
        Notification notification = new Notification();
        notification.setTitle(dto.getTitle());
        notification.setMessage(dto.getMessage());
        notification.setType(dto.getType());
        notification.setReferenceType(dto.getReferenceType());
        notification.setReferenceId(dto.getReferenceId());
        notification.setUserId(dto.getUserId());
        notification.setPriority(dto.getPriority());
        notification.setRead(false);
        return notification;
    }

    public NotificationResponseDto toDto(Notification entity) {
        if (entity == null) return null;

        NotificationResponseDto dto = new NotificationResponseDto();
        dto.setId(entity.getId());
        dto.setTitle(entity.getTitle());
        dto.setMessage(entity.getMessage());
        dto.setType(entity.getType());
        dto.setReferenceType(entity.getReferenceType());
        dto.setReferenceId(entity.getReferenceId());
        dto.setUserId(entity.getUserId());
        dto.setPriority(entity.getPriority());
        dto.setRead(entity.isRead());
        dto.setCreatedAt(entity.getCreatedAt());
        return dto;
    }
}


