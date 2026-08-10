package com.crm.backend.meeting.service.impl;

import com.crm.backend.meeting.dto.MeetingRequestDto;
import com.crm.backend.meeting.dto.MeetingResponseDto;
import com.crm.backend.meeting.entity.Meeting;
import com.crm.backend.meeting.mapper.MeetingMapper;
import com.crm.backend.meeting.repository.MeetingRepository;
import com.crm.backend.auth.repository.UserRepository;
import com.crm.backend.auth.entity.User;
import com.crm.backend.meeting.service.MeetingService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.HashSet;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class MeetingServiceImpl implements MeetingService {

    private final MeetingRepository meetingRepository;
    private final MeetingMapper meetingMapper;
    private final UserRepository userRepository;

    private Long getCurrentUserId() {
        try {
            String email = SecurityContextHolder.getContext().getAuthentication().getName();
            return userRepository.findByEmail(email).map(User::getId).orElse(1L);
        } catch (Exception e) {
            log.warn("Error fetching user ID", e);
            return 1L;
        }
    }

    @Override
    @Transactional
    public MeetingResponseDto createMeeting(MeetingRequestDto requestDto) {
        log.info("Creating new meeting: {}", requestDto.getTitle());
        Meeting meeting = meetingMapper.toEntity(requestDto);
        meeting.setOrganizerId(getCurrentUserId());
        
        if (meeting.getParticipantIds() == null) {
            meeting.setParticipantIds(new HashSet<>());
        }
        
        Meeting savedMeeting = meetingRepository.save(meeting);
        return meetingMapper.toDto(savedMeeting);
    }

    @Override
    public MeetingResponseDto getMeetingById(Long id) {
        log.info("Fetching meeting with id: {}", id);
        Meeting meeting = meetingRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Meeting not found with id: " + id));
        return meetingMapper.toDto(meeting);
    }

    @Override
    public List<MeetingResponseDto> getAllMeetings() {
        log.info("Fetching personal meetings for current user");
        Long userId = getCurrentUserId();
        return meetingRepository.findPersonalMeetings(userId).stream()
                .map(meetingMapper::toDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public MeetingResponseDto updateMeeting(Long id, MeetingRequestDto requestDto) {
        log.info("Updating meeting with id: {}", id);
        Meeting existingMeeting = meetingRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Meeting not found with id: " + id));
                
        existingMeeting.setTitle(requestDto.getTitle());
        existingMeeting.setDescription(requestDto.getDescription());
        existingMeeting.setCustomerId(requestDto.getCustomerId());
        existingMeeting.setDealId(requestDto.getDealId());
        existingMeeting.setStartTime(requestDto.getStartTime());
        existingMeeting.setEndTime(requestDto.getEndTime());
        existingMeeting.setStatus(requestDto.getStatus());
        existingMeeting.setMeetingType(requestDto.getMeetingType());
        
        if (requestDto.getParticipantIds() != null) {
            existingMeeting.setParticipantIds(requestDto.getParticipantIds());
        }
        
        Meeting updatedMeeting = meetingRepository.save(existingMeeting);
        return meetingMapper.toDto(updatedMeeting);
    }

    @Override
    @Transactional
    public void deleteMeeting(Long id) {
        log.info("Deleting meeting with id: {}", id);
        if (!meetingRepository.existsById(id)) {
            throw new RuntimeException("Meeting not found with id: " + id);
        }
        meetingRepository.deleteById(id);
    }

    @Override
    @Transactional
    public MeetingResponseDto inviteParticipants(Long meetingId, List<Long> participantIds) {
        log.info("Inviting participants to meeting: {}", meetingId);
        Meeting meeting = meetingRepository.findById(meetingId)
                .orElseThrow(() -> new RuntimeException("Meeting not found with id: " + meetingId));
                
        if (meeting.getParticipantIds() == null) {
            meeting.setParticipantIds(new HashSet<>());
        }
        meeting.getParticipantIds().addAll(participantIds);
        
        Meeting updatedMeeting = meetingRepository.save(meeting);
        return meetingMapper.toDto(updatedMeeting);
    }

    @Override
    public List<MeetingResponseDto> getMeetingsByOrganizer(Long organizerId) {
        log.info("Fetching meetings for organizer: {}", organizerId);
        return meetingRepository.findByOrganizerId(organizerId).stream()
                .map(meetingMapper::toDto)
                .collect(Collectors.toList());
    }

    @Override
    public List<MeetingResponseDto> getMeetingsByParticipant(Long participantId) {
        log.info("Fetching meetings for participant: {}", participantId);
        return meetingRepository.findByParticipantId(participantId).stream()
                .map(meetingMapper::toDto)
                .collect(Collectors.toList());
    }

    @Override
    public List<MeetingResponseDto> getMeetingsForToday() {
        log.info("Fetching meetings for today");
        LocalDateTime startOfDay = LocalDateTime.now().with(LocalTime.MIN);
        LocalDateTime endOfDay = LocalDateTime.now().with(LocalTime.MAX);
        return meetingRepository.findMeetingsForToday(startOfDay, endOfDay).stream()
                .map(meetingMapper::toDto)
                .collect(Collectors.toList());
    }

    @Override
    public List<MeetingResponseDto> getUpcomingMeetings() {
        log.info("Fetching upcoming meetings");
        return meetingRepository.findUpcomingMeetings(LocalDateTime.now()).stream()
                .map(meetingMapper::toDto)
                .collect(Collectors.toList());
    }

    @Override
    public List<MeetingResponseDto> getMeetingsInDateRange(LocalDateTime startDate, LocalDateTime endDate) {
        log.info("Fetching meetings between {} and {}", startDate, endDate);
        return meetingRepository.findMeetingsInDateRange(startDate, endDate).stream()
                .map(meetingMapper::toDto)
                .collect(Collectors.toList());
    }
}
