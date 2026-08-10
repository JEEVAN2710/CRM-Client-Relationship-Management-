package com.crm.backend.project.service;

import com.crm.backend.project.dto.MilestoneRequestDto;
import com.crm.backend.project.dto.MilestoneResponseDto;
import com.crm.backend.project.dto.MilestoneStatsDto;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.time.LocalDate;
import java.util.List;

public interface MilestoneService {
    MilestoneResponseDto createMilestone(Long projectId, MilestoneRequestDto request);
    MilestoneResponseDto updateMilestone(Long projectId, Long milestoneId, MilestoneRequestDto request);
    void deleteMilestone(Long projectId, Long milestoneId);
    MilestoneResponseDto getMilestone(Long projectId, Long milestoneId);
    Page<MilestoneResponseDto> searchMilestones(Long projectId, String search, String status, String priority, Long ownerId, LocalDate dateFrom, LocalDate dateTo, Pageable pageable);
    MilestoneStatsDto getMilestoneStats(Long projectId);
    List<MilestoneResponseDto> getMilestoneTimeline(Long projectId);
    List<MilestoneResponseDto> getMilestonesForCalendar(LocalDate start, LocalDate end);
}
