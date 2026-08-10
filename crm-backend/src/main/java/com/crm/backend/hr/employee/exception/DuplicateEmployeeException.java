package com.crm.backend.hr.employee.exception;

import com.crm.backend.exception.BadRequestException;

public class DuplicateEmployeeException extends BadRequestException {
    
    public DuplicateEmployeeException(String message) {
        super(message);
    }
}
