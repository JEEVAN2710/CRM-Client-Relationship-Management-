package com.crm.backend.activity.event;

import com.crm.backend.activity.dto.RecordActivityRequest;

public class UserEvent extends BaseActivityEvent {
    public UserEvent(Object source, RecordActivityRequest request) {
        super(source, request);
    }
}


