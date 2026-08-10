package com.crm.backend.meeting.mapper;

import com.crm.backend.meeting.dto.MeetingRequestDto;
import com.crm.backend.meeting.dto.MeetingResponseDto;
import com.crm.backend.meeting.entity.Meeting;
import org.springframework.stereotype.Component;

@Component
public class MeetingMapper {

    public Meeting toEntity(MeetingRequestDto dto) {
        if (dto == null) {
            return null;
        }
        return Meeting.builder()
                .title(dto.getTitle())
                .description(dto.getDescription())
                .customerId(dto.getCustomerId())
                .dealId(dto.getDealId())
                .startTime(dto.getStartTime())
                .endTime(dto.getEndTime())
                .status(dto.getStatus())
                .meetingType(dto.getMeetingType())
                .participantIds(dto.getParticipantIds())
                .build();
    }

    public MeetingResponseDto toDto(Meeting entity) {
        if (entity == null) {
            return null;
        }
        MeetingResponseDto dto = new MeetingResponseDto();
        dto.setId(entity.getId());
        dto.setTitle(entity.getTitle());
        dto.setDescription(entity.getDescription());
        dto.setCustomerId(entity.getCustomerId());
        dto.setDealId(entity.getDealId());
        dto.setOrganizerId(entity.getOrganizerId());
        dto.setStartTime(entity.getStartTime());
        dto.setEndTime(entity.getEndTime());
        dto.setStatus(entity.getStatus());
        dto.setMeetingType(entity.getMeetingType());
        dto.setParticipantIds(entity.getParticipantIds());
        return dto;
    }
}


