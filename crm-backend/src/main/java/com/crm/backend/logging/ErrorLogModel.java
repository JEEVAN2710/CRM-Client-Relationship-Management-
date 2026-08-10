package com.crm.backend.logging;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * Model representing a single error log entry captured by the Enterprise Error Logging System.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ErrorLogModel {

    private String requestId;
    private LocalDateTime timestamp;
    private String threadName;
    private String user;
    private String method;
    private String endpoint;
    private String exceptionClass;
    private String message;
    private String rootCause;
    private String stackTrace;
}


