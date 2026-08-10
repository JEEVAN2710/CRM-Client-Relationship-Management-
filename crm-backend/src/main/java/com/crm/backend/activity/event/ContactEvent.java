package com.crm.backend.activity.event;

import com.crm.backend.activity.dto.RecordActivityRequest;

public class ContactEvent extends BaseActivityEvent {
    public ContactEvent(Object source, RecordActivityRequest request) {
        super(source, request);
    }
}


