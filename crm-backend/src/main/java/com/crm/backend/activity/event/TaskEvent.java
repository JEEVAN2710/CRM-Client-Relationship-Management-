package com.crm.backend.activity.event;

import com.crm.backend.activity.dto.RecordActivityRequest;

public class TaskEvent extends BaseActivityEvent {
    public TaskEvent(Object source, RecordActivityRequest request) {
        super(source, request);
    }
}


