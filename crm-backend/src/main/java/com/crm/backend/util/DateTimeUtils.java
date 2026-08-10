package com.crm.backend.util;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

public class DateTimeUtils {

    public static final String DEFAULT_DATE_TIME_FORMAT = "yyyy-MM-dd HH:mm:ss";
    public static final DateTimeFormatter DEFAULT_FORMATTER = DateTimeFormatter.ofPattern(DEFAULT_DATE_TIME_FORMAT);

    private DateTimeUtils() {
        // Private constructor for utility class
    }

    public static String format(LocalDateTime localDateTime) {
        if (localDateTime == null) {
            return null;
        }
        return localDateTime.format(DEFAULT_FORMATTER);
    }

    public static LocalDateTime parse(String dateString) {
        if (dateString == null || dateString.isBlank()) {
            return null;
        }
        return LocalDateTime.parse(dateString, DEFAULT_FORMATTER);
    }
}


