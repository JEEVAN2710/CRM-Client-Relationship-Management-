package com.crm.backend.hr.leave.dto;

import com.crm.backend.hr.leave.enums.LeaveType;
import lombok.Data;
import java.time.LocalDate;

@Data
public class LeaveRequestDto {
    private LeaveType leaveType;
    private LocalDate startDate;
    private LocalDate endDate;
    private String reason;
}
