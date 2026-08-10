package com.crm.backend.project.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MilestoneStatsDto {
    private long totalMilestones;
    private long completed;
    private long pending;
    private long delayed;
    private long upcoming;
    private double averageCompletion;
}
