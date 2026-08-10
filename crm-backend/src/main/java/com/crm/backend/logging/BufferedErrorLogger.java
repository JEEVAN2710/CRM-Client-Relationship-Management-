package com.crm.backend.logging;

import jakarta.annotation.PreDestroy;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.ConcurrentLinkedQueue;
import java.util.concurrent.atomic.AtomicBoolean;

/**
 * In-memory thread-safe buffer for capturing error logs.
 * Minimizes disk I/O by flushing logs to disk only when:
 * 1. Buffer size reaches 100 entries
 * 2. Every 60 seconds (via {@link LogScheduler})
 * 3. Application shutdown (via {@link PreDestroy})
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class BufferedErrorLogger {

    private static final int MAX_BUFFER_SIZE = 100;
    private final ConcurrentLinkedQueue<ErrorLogModel> logBuffer = new ConcurrentLinkedQueue<>();
    private final ErrorLogService errorLogService;
    private final AtomicBoolean isFlushing = new AtomicBoolean(false);

    /**
     * Enqueues an exception details into the in-memory buffer.
     * Triggers an immediate flush if buffer threshold (100) is reached.
     *
     * @param throwable exception caught
     * @param request current HTTP request
     */
    public void logError(Throwable throwable, HttpServletRequest request) {
        try {
            String currentUser = getCurrentUsername();
            String method = request != null ? request.getMethod() : "N/A";
            String endpoint = request != null ? request.getRequestURI() : "N/A";
            String requestId = request != null && request.getAttribute("X-Request-Id") != null
                    ? request.getAttribute("X-Request-Id").toString()
                    : UUID.randomUUID().toString();

            ErrorLogModel model = ErrorLogModel.builder()
                    .requestId(requestId)
                    .timestamp(LocalDateTime.now())
                    .threadName(Thread.currentThread().getName())
                    .user(currentUser)
                    .method(method)
                    .endpoint(endpoint)
                    .exceptionClass(throwable != null ? throwable.getClass().getName() : "Unknown")
                    .message(throwable != null ? throwable.getMessage() : "No error message")
                    .rootCause(errorLogService.extractRootCause(throwable))
                    .stackTrace(errorLogService.formatStackTrace(throwable))
                    .build();

            logBuffer.add(model);

            if (logBuffer.size() >= MAX_BUFFER_SIZE) {
                log.info("Log buffer reached maximum capacity ({}). Triggering immediate flush.", MAX_BUFFER_SIZE);
                flush();
            }
        } catch (Exception e) {
            log.error("Failed to enqueue error log in BufferedErrorLogger", e);
        }
    }

    /**
     * Flushes all current entries from the memory buffer to disk.
     * Thread-safe using atomic lock to prevent concurrent duplicate flushes.
     */
    public void flush() {
        if (logBuffer.isEmpty()) {
            return;
        }

        if (isFlushing.compareAndSet(false, true)) {
            try {
                List<ErrorLogModel> logsToWrite = new ArrayList<>();
                ErrorLogModel logItem;
                while ((logItem = logBuffer.poll()) != null) {
                    logsToWrite.add(logItem);
                }

                if (!logsToWrite.isEmpty()) {
                    errorLogService.writeLogs(logsToWrite);
                }
            } finally {
                isFlushing.set(false);
            }
        }
    }

    /**
     * Ensures all pending logs are flushed to disk before JVM shutdown.
     */
    @PreDestroy
    public void onShutdown() {
        log.info("Application shutting down. Flushing remaining error logs to disk...");
        flush();
    }

    /**
     * Helper to extract current authenticated username from Spring Security context.
     *
     * @return authenticated username or "anonymousUser"
     */
    private String getCurrentUsername() {
        try {
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            if (authentication != null && authentication.isAuthenticated() && !"anonymousUser".equals(authentication.getPrincipal())) {
                return authentication.getName();
            }
        } catch (Exception ignored) {
        }
        return "anonymousUser";
    }
}


