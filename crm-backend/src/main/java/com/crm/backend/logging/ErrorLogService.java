package com.crm.backend.logging;

import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.io.PrintWriter;
import java.io.StringWriter;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardOpenOption;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;

/**
 * Service responsible for writing batch error logs to disk.
 * Automatically manages date-partitioned folder structure (logs/yyyy-MM-dd/error.txt).
 */
@Slf4j
@Service
public class ErrorLogService {

    private static final String BASE_LOG_DIR = "logs";
    private static final String FILE_NAME = "error.txt";
    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd");
    private static final DateTimeFormatter TIMESTAMP_FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");

    /**
     * Writes a batch of {@link ErrorLogModel} entries to today's error log file.
     * Creates directories on-demand if they do not exist.
     *
     * @param logModels list of error log models to persist
     */
    public synchronized void writeLogs(List<ErrorLogModel> logModels) {
        if (logModels == null || logModels.isEmpty()) {
            return;
        }

        try {
            String todayFolder = LocalDate.now().format(DATE_FORMATTER);
            Path dirPath = Paths.get(BASE_LOG_DIR, todayFolder);

            if (!Files.exists(dirPath)) {
                Files.createDirectories(dirPath);
            }

            Path filePath = dirPath.resolve(FILE_NAME);
            StringBuilder content = new StringBuilder();

            for (ErrorLogModel model : logModels) {
                content.append("---------------------------------------------------\n")
                        .append("Timestamp   : ").append(model.getTimestamp() != null ? model.getTimestamp().format(TIMESTAMP_FORMATTER) : "").append("\n")
                        .append("Request Id  : ").append(model.getRequestId() != null ? model.getRequestId() : "N/A").append("\n")
                        .append("Thread      : ").append(model.getThreadName() != null ? model.getThreadName() : "").append("\n")
                        .append("User        : ").append(model.getUser() != null ? model.getUser() : "anonymousUser").append("\n")
                        .append("Method      : ").append(model.getMethod() != null ? model.getMethod() : "").append("\n")
                        .append("Endpoint    : ").append(model.getEndpoint() != null ? model.getEndpoint() : "").append("\n")
                        .append("Exception   : ").append(model.getExceptionClass() != null ? model.getExceptionClass() : "").append("\n")
                        .append("Message     : ").append(model.getMessage() != null ? model.getMessage() : "").append("\n")
                        .append("Root Cause  : ").append(model.getRootCause() != null ? model.getRootCause() : "").append("\n")
                        .append("StackTrace  :\n").append(model.getStackTrace() != null ? model.getStackTrace() : "").append("\n")
                        .append("---------------------------------------------------\n\n");
            }

            Files.writeString(filePath, content.toString(), StandardOpenOption.CREATE, StandardOpenOption.APPEND);
            log.info("Successfully flushed {} error log entries to disk at {}", logModels.size(), filePath.toAbsolutePath());
        } catch (Exception e) {
            log.error("Failed to write buffered error logs to disk", e);
        }
    }

    /**
     * Converts a {@link Throwable} stack trace to a string representation.
     *
     * @param throwable exception
     * @return full stack trace as string
     */
    public String formatStackTrace(Throwable throwable) {
        if (throwable == null) {
            return "";
        }
        StringWriter sw = new StringWriter();
        PrintWriter pw = new PrintWriter(sw);
        throwable.printStackTrace(pw);
        return sw.toString();
    }

    /**
     * Extracts root cause message from a Throwable.
     *
     * @param throwable exception
     * @return root cause string
     */
    public String extractRootCause(Throwable throwable) {
        if (throwable == null) {
            return "N/A";
        }
        Throwable cause = throwable;
        while (cause.getCause() != null && cause.getCause() != cause) {
            cause = cause.getCause();
        }
        return cause.getClass().getName() + ": " + (cause.getMessage() != null ? cause.getMessage() : "No message");
    }
}


