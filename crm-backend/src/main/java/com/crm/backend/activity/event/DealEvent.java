package com.crm.backend.activity.event;

import com.crm.backend.activity.dto.RecordActivityRequest;

public class DealEvent extends BaseActivityEvent {
    public DealEvent(Object source, RecordActivityRequest request) {
        super(source, request);
    }
}


