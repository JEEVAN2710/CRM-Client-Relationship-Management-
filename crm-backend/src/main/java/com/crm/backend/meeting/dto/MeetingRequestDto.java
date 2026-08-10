package com.crm.backend.meeting.dto;

import com.crm.backend.meeting.entity.MeetingStatus;
import com.crm.backend.meeting.entity.MeetingType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.Set;


@Data
public class MeetingRequestDto {
    
    @NotBlank(message = "Title cannot be empty")
    private String title;
    
    private String description;
    
    private Long customerId;
    
    private Long dealId;
    
    @NotNull(message = "Start time is required")
    @com.fasterxml.jackson.annotation.JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
    private LocalDateTime startTime;
    
    @NotNull(message = "End time is required")
    @com.fasterxml.jackson.annotation.JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
    private LocalDateTime endTime;
    
    @NotNull(message = "Meeting status is required")
    private MeetingStatus status;
    
    @NotNull(message = "Meeting type is required")
    private MeetingType meetingType;
    
    private Set<Long> participantIds;
}


