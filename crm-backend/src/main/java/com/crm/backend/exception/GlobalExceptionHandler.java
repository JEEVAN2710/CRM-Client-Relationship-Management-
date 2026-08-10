package com.crm.backend.exception;

import com.crm.backend.logging.BufferedErrorLogger;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

/**
 * Centralized Global Exception Handler for the CRM Backend Application.
 * Intercepts all runtime and security exceptions, pushes error details into the
 * {@link BufferedErrorLogger} memory queue (preventing per-request disk writes),
 * and returns standardized JSON error responses.
 */
@Slf4j
@RestControllerAdvice
@RequiredArgsConstructor
public class GlobalExceptionHandler {

    private final BufferedErrorLogger bufferedErrorLogger;

    /**
     * Handles ResourceNotFoundException (HTTP 404 Not Found).
     *
     * @param ex      the exception instance
     * @param request the HTTP request instance
     * @return a structured error response with HTTP 404 status
     */
    @ExceptionHandler(ResourceNotFoundException.class)
    public ResponseEntity<ErrorResponse> handleResourceNotFoundException(
            ResourceNotFoundException ex, HttpServletRequest request) {
        log.error("Resource Not Found [URI: {}]: {}", request.getRequestURI(), ex.getMessage());
        bufferedErrorLogger.logError(ex, request);

        ErrorResponse errorResponse = ErrorResponse.builder()
                .status(HttpStatus.NOT_FOUND.value())
                .error(HttpStatus.NOT_FOUND.getReasonPhrase())
                .message(ex.getMessage())
                .path(request.getRequestURI())
                .timestamp(LocalDateTime.now())
                .build();
        return new ResponseEntity<>(errorResponse, HttpStatus.NOT_FOUND);
    }

    /**
     * Handles BadRequestException (HTTP 400 Bad Request).
     *
     * @param ex      the exception instance
     * @param request the HTTP request instance
     * @return a structured error response with HTTP 400 status
     */
    @ExceptionHandler(BadRequestException.class)
    public ResponseEntity<ErrorResponse> handleBadRequestException(
            BadRequestException ex, HttpServletRequest request) {
        log.error("Bad Request [URI: {}]: {}", request.getRequestURI(), ex.getMessage());
        bufferedErrorLogger.logError(ex, request);

        ErrorResponse errorResponse = ErrorResponse.builder()
                .status(HttpStatus.BAD_REQUEST.value())
                .error(HttpStatus.BAD_REQUEST.getReasonPhrase())
                .message(ex.getMessage())
                .path(request.getRequestURI())
                .timestamp(LocalDateTime.now())
                .build();
        return new ResponseEntity<>(errorResponse, HttpStatus.BAD_REQUEST);
    }

    /**
     * Handles UnauthorizedException (HTTP 401 Unauthorized).
     *
     * @param ex      the exception instance
     * @param request the HTTP request instance
     * @return a structured error response with HTTP 401 status
     */
    @ExceptionHandler(UnauthorizedException.class)
    public ResponseEntity<ErrorResponse> handleUnauthorizedException(
            UnauthorizedException ex, HttpServletRequest request) {
        log.error("Unauthorized Access [URI: {}]: {}", request.getRequestURI(), ex.getMessage());
        bufferedErrorLogger.logError(ex, request);

        ErrorResponse errorResponse = ErrorResponse.builder()
                .status(HttpStatus.UNAUTHORIZED.value())
                .error(HttpStatus.UNAUTHORIZED.getReasonPhrase())
                .message(ex.getMessage())
                .path(request.getRequestURI())
                .timestamp(LocalDateTime.now())
                .build();
        return new ResponseEntity<>(errorResponse, HttpStatus.UNAUTHORIZED);
    }

    /**
     * Handles MethodArgumentNotValidException for DTO validation errors (HTTP 400 Bad Request).
     *
     * @param ex      the validation exception instance
     * @param request the HTTP request instance
     * @return a structured error response with field error mappings
     */
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ErrorResponse> handleValidationException(
            MethodArgumentNotValidException ex, HttpServletRequest request) {
        log.error("Validation Failure [URI: {}]: {}", request.getRequestURI(), ex.getMessage());
        bufferedErrorLogger.logError(ex, request);

        Map<String, String> errors = new HashMap<>();
        ex.getBindingResult().getAllErrors().forEach(error -> {
            String fieldName = ((FieldError) error).getField();
            String errorMessage = error.getDefaultMessage();
            errors.put(fieldName, errorMessage);
        });

        ErrorResponse errorResponse = ErrorResponse.builder()
                .status(HttpStatus.BAD_REQUEST.value())
                .error("Validation Failed")
                .message("Invalid request payload parameters")
                .fieldErrors(errors)
                .path(request.getRequestURI())
                .timestamp(LocalDateTime.now())
                .build();
        return new ResponseEntity<>(errorResponse, HttpStatus.BAD_REQUEST);
    }

    /**
     * Handles Spring Security BadCredentialsException (HTTP 401 Unauthorized).
     *
     * @param ex      the bad credentials exception
     * @param request the HTTP request instance
     * @return a structured error response with HTTP 401 status
     */
    @ExceptionHandler(BadCredentialsException.class)
    public ResponseEntity<ErrorResponse> handleBadCredentialsException(
            BadCredentialsException ex, HttpServletRequest request) {
        log.error("Bad Credentials [URI: {}]: {}", request.getRequestURI(), ex.getMessage());
        bufferedErrorLogger.logError(ex, request);

        ErrorResponse errorResponse = ErrorResponse.builder()
                .status(HttpStatus.UNAUTHORIZED.value())
                .error(HttpStatus.UNAUTHORIZED.getReasonPhrase())
                .message("Invalid username or password")
                .path(request.getRequestURI())
                .timestamp(LocalDateTime.now())
                .build();
        return new ResponseEntity<>(errorResponse, HttpStatus.UNAUTHORIZED);
    }

    /**
     * Handles Spring Security AccessDeniedException (HTTP 403 Forbidden).
     *
     * @param ex      the access denied exception
     * @param request the HTTP request instance
     * @return a structured error response with HTTP 403 status
     */
    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<ErrorResponse> handleAccessDeniedException(
            AccessDeniedException ex, HttpServletRequest request) {
        log.error("Access Denied [URI: {}]: {}", request.getRequestURI(), ex.getMessage());
        bufferedErrorLogger.logError(ex, request);

        ErrorResponse errorResponse = ErrorResponse.builder()
                .status(HttpStatus.FORBIDDEN.value())
                .error(HttpStatus.FORBIDDEN.getReasonPhrase())
                .message("Access denied: You do not have permission to access this resource")
                .path(request.getRequestURI())
                .timestamp(LocalDateTime.now())
                .build();
        return new ResponseEntity<>(errorResponse, HttpStatus.FORBIDDEN);
    }

    /**
     * Handles DataIntegrityViolationException (HTTP 409 Conflict).
     *
     * @param ex      the exception instance
     * @param request the HTTP request instance
     * @return a structured error response with HTTP 409 status
     */
    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<ErrorResponse> handleDataIntegrityViolationException(
            DataIntegrityViolationException ex, HttpServletRequest request) {
        log.error("Data Integrity Violation [URI: {}]: {}", request.getRequestURI(), ex.getMessage());
        bufferedErrorLogger.logError(ex, request);

        ErrorResponse errorResponse = ErrorResponse.builder()
                .success(false)
                .status(HttpStatus.CONFLICT.value())
                .error(HttpStatus.CONFLICT.getReasonPhrase())
                .message("A unique business code could not be generated.")
                .errorCode("BUSINESS_CODE_DUPLICATE")
                .path(request.getRequestURI())
                .timestamp(LocalDateTime.now())
                .build();
        return new ResponseEntity<>(errorResponse, HttpStatus.CONFLICT);
    }

    /**
     * Uncaught fallback handler for all general runtime exceptions (HTTP 500 Internal Server Error).
     *
     * @param ex      the unexpected exception
     * @param request the HTTP request instance
     * @return a structured error response with HTTP 500 status
     */
    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErrorResponse> handleGlobalException(
            Exception ex, HttpServletRequest request) {
        log.error("Unhandled Global Exception [URI: {}]: ", request.getRequestURI(), ex);
        bufferedErrorLogger.logError(ex, request);

        StringBuilder sb = new StringBuilder();
        sb.append(ex.getMessage()).append(" | ");
        for (StackTraceElement e : ex.getStackTrace()) {
            sb.append(e.toString()).append(" | ");
        }

        ErrorResponse errorResponse = ErrorResponse.builder()
                .status(HttpStatus.INTERNAL_SERVER_ERROR.value())
                .error(HttpStatus.INTERNAL_SERVER_ERROR.getReasonPhrase())
                .message(sb.toString())
                .path(request.getRequestURI())
                .timestamp(LocalDateTime.now())
                .build();
        return new ResponseEntity<>(errorResponse, HttpStatus.INTERNAL_SERVER_ERROR);
    }
}


