package com.crm.backend.activity.event;

import com.crm.backend.activity.dto.RecordActivityRequest;
import org.springframework.context.ApplicationEvent;

public abstract class BaseActivityEvent extends ApplicationEvent {
    private final RecordActivityRequest request;

    public BaseActivityEvent(Object source, RecordActivityRequest request) {
        super(source);
        this.request = request;
    }

    public RecordActivityRequest getRequest() {
        return request;
    }
}


