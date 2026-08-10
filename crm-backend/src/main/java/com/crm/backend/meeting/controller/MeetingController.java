package com.crm.backend.meeting.controller;

import com.crm.backend.meeting.dto.MeetingRequestDto;
import com.crm.backend.meeting.dto.MeetingResponseDto;
import com.crm.backend.meeting.service.MeetingService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;


@RestController
@RequestMapping("/api/meetings")
@RequiredArgsConstructor
@Tag(name = "Meetings", description = "Calendar & Meetings management APIs")
public class MeetingController {

    private final MeetingService meetingService;

    @PostMapping
    @Operation(summary = "Create a new meeting")
    public ResponseEntity<MeetingResponseDto> createMeeting(@Valid @RequestBody MeetingRequestDto requestDto) {
        return new ResponseEntity<>(meetingService.createMeeting(requestDto), HttpStatus.CREATED);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get meeting by ID")
    public ResponseEntity<MeetingResponseDto> getMeetingById(@PathVariable Long id) {
        return ResponseEntity.ok(meetingService.getMeetingById(id));
    }

    @GetMapping
    @Operation(summary = "Get all meetings")
    public ResponseEntity<List<MeetingResponseDto>> getAllMeetings() {
        return ResponseEntity.ok(meetingService.getAllMeetings());
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update an existing meeting")
    public ResponseEntity<MeetingResponseDto> updateMeeting(@PathVariable Long id, @Valid @RequestBody MeetingRequestDto requestDto) {
        return ResponseEntity.ok(meetingService.updateMeeting(id, requestDto));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a meeting")
    public ResponseEntity<Void> deleteMeeting(@PathVariable Long id) {
        meetingService.deleteMeeting(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/participants")
    @Operation(summary = "Invite participants to a meeting")
    public ResponseEntity<MeetingResponseDto> inviteParticipants(
            @PathVariable Long id, 
            @RequestBody List<Long> participantIds) {
        return ResponseEntity.ok(meetingService.inviteParticipants(id, participantIds));
    }

    @GetMapping("/organizer/{organizerId}")
    @Operation(summary = "Get meetings by organizer ID")
    public ResponseEntity<List<MeetingResponseDto>> getMeetingsByOrganizer(@PathVariable Long organizerId) {
        return ResponseEntity.ok(meetingService.getMeetingsByOrganizer(organizerId));
    }

    @GetMapping("/participant/{participantId}")
    @Operation(summary = "Get meetings by participant ID")
    public ResponseEntity<List<MeetingResponseDto>> getMeetingsByParticipant(@PathVariable Long participantId) {
        return ResponseEntity.ok(meetingService.getMeetingsByParticipant(participantId));
    }

    @GetMapping("/today")
    @Operation(summary = "Get today's meetings")
    public ResponseEntity<List<MeetingResponseDto>> getMeetingsForToday() {
        return ResponseEntity.ok(meetingService.getMeetingsForToday());
    }

    @GetMapping("/upcoming")
    @Operation(summary = "Get upcoming meetings")
    public ResponseEntity<List<MeetingResponseDto>> getUpcomingMeetings() {
        return ResponseEntity.ok(meetingService.getUpcomingMeetings());
    }

    @GetMapping("/range")
    @Operation(summary = "Get meetings in date range")
    public ResponseEntity<List<MeetingResponseDto>> getMeetingsInDateRange(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate) {
        return ResponseEntity.ok(meetingService.getMeetingsInDateRange(startDate, endDate));
    }
}


