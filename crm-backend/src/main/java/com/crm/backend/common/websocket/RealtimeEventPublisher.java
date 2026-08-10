package com.crm.backend.common.websocket;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class RealtimeEventPublisher {

    private final SimpMessagingTemplate messagingTemplate;

    public void publishEvent(String destination, String eventType, Object payload) {
        try {
            Map<String, Object> message = Map.of(
                "eventType", eventType,
                "timestamp", System.currentTimeMillis(),
                "data", payload != null ? payload : Map.of()
            );
            messagingTemplate.convertAndSend(destination, message);
            log.info("Published real-time event {} to {}", eventType, destination);
        } catch (Exception e) {
            log.warn("Failed to publish real-time event to {}: {}", destination, e.getMessage());
        }
    }
}
