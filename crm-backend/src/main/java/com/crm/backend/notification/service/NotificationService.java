package com.crm.backend.notification.service;

import com.crm.backend.notification.dto.NotificationCreateDto;
import com.crm.backend.notification.dto.NotificationResponseDto;
import com.crm.backend.notification.entity.Notification;
import com.crm.backend.notification.mapper.NotificationMapper;
import com.crm.backend.notification.repository.NotificationRepository;
import com.crm.backend.auth.repository.UserRepository;
import com.crm.backend.auth.entity.User;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import com.crm.backend.auth.entity.User;
import com.crm.backend.common.websocket.RealtimeEventPublisher;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;



@Service
@RequiredArgsConstructor
@Slf4j
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final NotificationMapper notificationMapper;
    private final UserRepository userRepository;
    private final RealtimeEventPublisher realtimeEventPublisher;

    private Long getCurrentUserId() {
        try {
            String email = SecurityContextHolder.getContext().getAuthentication().getName();
            return userRepository.findByEmail(email).map(User::getId).orElse(1L);
        } catch (Exception e) {
            return 1L;
        }
    }

    @Transactional(readOnly = true)
    public Page<NotificationResponseDto> getNotificationHistory(Pageable pageable) {
        Long userId = getCurrentUserId();
        log.info("Fetching notifications for user: {}", userId);
        return notificationRepository.findByUserId(userId, pageable)
                .map(notificationMapper::toDto);
    }

    @Transactional(readOnly = true)
    public long getUnreadCount() {
        Long userId = getCurrentUserId();
        log.info("Fetching unread notification count for user: {}", userId);
        return notificationRepository.countByUserIdAndIsReadFalse(userId);
    }

    @Transactional
    public void markAsRead(Long notificationId) {
        Long userId = getCurrentUserId();
        log.info("Marking notification {} as read for user: {}", notificationId, userId);
        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new RuntimeException("Notification not found with id: " + notificationId));
        
        if (!notification.getUserId().equals(userId)) {
            throw new RuntimeException("Access denied: Not the owner of the notification");
        }
        
        notification.setRead(true);
        notificationRepository.save(notification);
    }

    @Transactional
    public void markAllAsRead() {
        Long userId = getCurrentUserId();
        log.info("Marking all notifications as read for user: {}", userId);
        notificationRepository.markAllAsReadByUserId(userId);
    }

    @Transactional
    public void deleteNotification(Long notificationId) {
        Long userId = getCurrentUserId();
        log.info("Deleting notification {} for user: {}", notificationId, userId);
        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new RuntimeException("Notification not found with id: " + notificationId));
        
        if (!notification.getUserId().equals(userId)) {
            throw new RuntimeException("Access denied: Not the owner of the notification");
        }
        
        notificationRepository.delete(notification);
    }

    @Transactional
    public NotificationResponseDto createNotification(NotificationCreateDto createDto) {
        log.info("Creating notification for user: {}", createDto.getUserId());
        Notification notification = notificationMapper.toEntity(createDto);
        Notification saved = notificationRepository.save(notification);
        NotificationResponseDto dto = notificationMapper.toDto(saved);
        realtimeEventPublisher.publishEvent("/topic/notifications", "NOTIFICATION_CREATED", dto);
        return dto;
    }
}
