package com.crm.backend.hr.attendance.controller;

import com.crm.backend.common.ApiResponse;
import com.crm.backend.hr.attendance.dto.AttendanceResponseDto;
import com.crm.backend.hr.attendance.dto.CheckInRequestDto;
import com.crm.backend.hr.attendance.service.AttendanceService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/hr/attendance")
@RequiredArgsConstructor
@Tag(name = "Attendance Management", description = "Endpoints for checking in/out and managing attendance")
public class AttendanceController {

    private final AttendanceService attendanceService;

    @PostMapping("/check-in")
    @Operation(summary = "Check in for the day")
    public ResponseEntity<ApiResponse<AttendanceResponseDto>> checkIn(@Valid @RequestBody CheckInRequestDto request) {
        AttendanceResponseDto response = attendanceService.checkIn(request);
        return ResponseEntity.ok(ApiResponse.success("Successfully checked in", response));
    }

    @PostMapping("/check-out")
    @Operation(summary = "Check out for the day")
    public ResponseEntity<ApiResponse<AttendanceResponseDto>> checkOut() {
        AttendanceResponseDto response = attendanceService.checkOut();
        return ResponseEntity.ok(ApiResponse.success("Successfully checked out", response));
    }

    @GetMapping("/my")
    @Operation(summary = "Get current user's attendance for a date range")
    public ResponseEntity<ApiResponse<List<AttendanceResponseDto>>> getMyAttendance(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        List<AttendanceResponseDto> response = attendanceService.getMyAttendance(startDate, endDate);
        return ResponseEntity.ok(ApiResponse.success("Fetched attendance history", response));
    }

    @GetMapping("/all")
    @Operation(summary = "Get all employees attendance for a specific date (Admin/HR)")
    public ResponseEntity<ApiResponse<List<AttendanceResponseDto>>> getAllAttendance(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        List<AttendanceResponseDto> response = attendanceService.getAllAttendanceByDate(date);
        return ResponseEntity.ok(ApiResponse.success("Fetched all attendance records", response));
    }

    @GetMapping("/all/monthly")
    @Operation(summary = "Get all employees attendance for a specific month and year (Admin/HR)")
    public ResponseEntity<ApiResponse<List<AttendanceResponseDto>>> getAllAttendanceByMonth(
            @RequestParam int month,
            @RequestParam int year) {
        List<AttendanceResponseDto> response = attendanceService.getAllAttendanceByMonth(month, year);
        return ResponseEntity.ok(ApiResponse.success("Fetched monthly attendance", response));
    }

    @PutMapping("/regularize/{id}")
    @Operation(summary = "Regularize attendance (e.g. forgot to check out)")
    public ResponseEntity<ApiResponse<AttendanceResponseDto>> regularizeAttendance(
            @PathVariable Long id,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime checkInTime,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime checkOutTime,
            @RequestParam String reason) {
        AttendanceResponseDto response = attendanceService.regularizeAttendance(id, checkInTime, checkOutTime, reason);
        return ResponseEntity.ok(ApiResponse.success("Attendance regularized successfully", response));
    }
}
