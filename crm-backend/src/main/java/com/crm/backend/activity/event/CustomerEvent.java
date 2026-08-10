package com.crm.backend.activity.event;

import com.crm.backend.activity.dto.RecordActivityRequest;

public class CustomerEvent extends BaseActivityEvent {
    public CustomerEvent(Object source, RecordActivityRequest request) {
        super(source, request);
    }
}


