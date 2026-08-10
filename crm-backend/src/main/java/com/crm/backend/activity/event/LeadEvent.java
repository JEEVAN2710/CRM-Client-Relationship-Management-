package com.crm.backend.activity.event;

import com.crm.backend.activity.dto.RecordActivityRequest;

public class LeadEvent extends BaseActivityEvent {
    public LeadEvent(Object source, RecordActivityRequest request) {
        super(source, request);
    }
}


