package com.crm.backend.meeting.dto;

import com.crm.backend.meeting.entity.MeetingStatus;
import com.crm.backend.meeting.entity.MeetingType;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.Set;


@Data
public class MeetingResponseDto {
    private Long id;
    private String title;
    private String description;
    private Long customerId;
    private Long dealId;
    private Long organizerId;
    @com.fasterxml.jackson.annotation.JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
    private LocalDateTime startTime;
    @com.fasterxml.jackson.annotation.JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
    private LocalDateTime endTime;
    private MeetingStatus status;
    private MeetingType meetingType;
    private Set<Long> participantIds;
}


