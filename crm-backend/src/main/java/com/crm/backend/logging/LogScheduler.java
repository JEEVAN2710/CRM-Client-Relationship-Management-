package com.crm.backend.logging;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

/**
 * Scheduler component responsible for periodic background flushing of the error log buffer.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class LogScheduler {

    private final BufferedErrorLogger bufferedErrorLogger;

    /**
     * Executes every 60 seconds (60,000 ms) to flush any buffered error logs to disk.
     */
    @Scheduled(fixedRate = 60000)
    public void scheduleLogFlush() {
        log.debug("Executing scheduled error log buffer flush (60s interval)...");
        bufferedErrorLogger.flush();
    }
}


