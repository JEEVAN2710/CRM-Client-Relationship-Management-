package com.crm.backend.hr.employee.exception;

import com.crm.backend.exception.ResourceNotFoundException;

public class EmployeeNotFoundException extends ResourceNotFoundException {
    
    public EmployeeNotFoundException(Long id) {
        super("Employee not found with ID: " + id);
    }

    public EmployeeNotFoundException(String message) {
        super(message);
    }
}
