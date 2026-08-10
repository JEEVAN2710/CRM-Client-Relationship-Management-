package com.crm.backend.project.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class TeamStatsDto {
    private long totalMembers;
    private long activeMembers;
    private long developers;
    private long qaEngineers;
    private long designers;
    private long managers;
    private double averageAllocation;
}
