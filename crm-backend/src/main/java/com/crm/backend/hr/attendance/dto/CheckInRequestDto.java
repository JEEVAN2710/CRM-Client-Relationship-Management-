package com.crm.backend.hr.attendance.dto;

import com.crm.backend.hr.attendance.entity.WorkMode;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class CheckInRequestDto {
    @NotNull(message = "Work mode is required")
    private WorkMode workMode;
    
    private String remarks;
}
