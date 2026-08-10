package com.crm.backend.hr.leave.dto;

import lombok.Data;

@Data
public class LeaveApprovalDto {
    private boolean approved;
    private String comments;
}
