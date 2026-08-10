package com.crm.backend.activity.listener;

import com.crm.backend.activity.event.BaseActivityEvent;
import com.crm.backend.activity.service.ActivityService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionalEventListener;
import org.springframework.transaction.event.TransactionPhase;

@Component
@RequiredArgsConstructor
@Slf4j
public class ActivityEventListener {

    private final ActivityService activityService;

    @EventListener
    public void handleActivityEvent(BaseActivityEvent event) {
        try {
            log.debug("Received Activity Event for Entity: {} ({})", event.getRequest().getEntityType(), event.getRequest().getEntityId());
            activityService.recordActivity(event.getRequest());
        } catch (Exception e) {
            log.error("Failed to record activity from event", e);
        }
    }
}


