package com.crm.backend.workqueue.service;

import com.crm.backend.workqueue.dto.WorkQueueItemDto;

import java.util.List;

/**
 * Service interface for dynamic role-based Work Queue retrieval.
 */
public interface WorkQueueService {

    /**
     * Retrieves dynamic work queue items according to caller's role.
     *
     * @return List of WorkQueueItemDto
     */
    List<WorkQueueItemDto> getWorkQueueItems();
}


