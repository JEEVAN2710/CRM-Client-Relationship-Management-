package com.crm.backend.project.service;

import com.crm.backend.project.dto.TeamMemberRequestDto;
import com.crm.backend.project.dto.TeamMemberResponseDto;
import com.crm.backend.project.dto.TeamStatsDto;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;

public interface ProjectTeamService {

    TeamMemberResponseDto addMember(Long projectId, TeamMemberRequestDto request);

    TeamMemberResponseDto updateMember(Long projectId, Long memberId, TeamMemberRequestDto request);

    void removeMember(Long projectId, Long memberId);

    void deactivateMember(Long projectId, Long memberId);

    void reactivateMember(Long projectId, Long memberId);

    Page<TeamMemberResponseDto> searchTeamMembers(Long projectId, String search,
                                                   String department, String role,
                                                   Boolean active, Pageable pageable);

    List<TeamMemberResponseDto> getProjectsByEmployee(Long employeeId);

    TeamStatsDto getTeamStats(Long projectId);
}
