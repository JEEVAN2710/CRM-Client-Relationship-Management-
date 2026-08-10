package com.crm.backend.meeting.service;

import com.crm.backend.meeting.dto.MeetingRequestDto;
import com.crm.backend.meeting.dto.MeetingResponseDto;

import java.time.LocalDateTime;
import java.util.List;


public interface MeetingService {
    MeetingResponseDto createMeeting(MeetingRequestDto requestDto);
    MeetingResponseDto getMeetingById(Long id);
    List<MeetingResponseDto> getAllMeetings();
    MeetingResponseDto updateMeeting(Long id, MeetingRequestDto requestDto);
    void deleteMeeting(Long id);
    MeetingResponseDto inviteParticipants(Long meetingId, List<Long> participantIds);
    List<MeetingResponseDto> getMeetingsByOrganizer(Long organizerId);
    List<MeetingResponseDto> getMeetingsByParticipant(Long participantId);
    List<MeetingResponseDto> getMeetingsForToday();
    List<MeetingResponseDto> getUpcomingMeetings();
    List<MeetingResponseDto> getMeetingsInDateRange(LocalDateTime startDate, LocalDateTime endDate);
}


