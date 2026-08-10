package com.crm.backend.hr.attendance.controller;

import com.crm.backend.common.ApiResponse;
import com.crm.backend.hr.attendance.dto.AttendanceSettingsDto;
import com.crm.backend.hr.attendance.service.AttendanceSettingsService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/hr/attendance/settings")
@RequiredArgsConstructor
@Tag(name = "Attendance Settings", description = "Endpoints for managing attendance settings")
public class AttendanceSettingsController {

    private final AttendanceSettingsService settingsService;

    @GetMapping
    @Operation(summary = "Get current attendance settings")
    public ResponseEntity<ApiResponse<AttendanceSettingsDto>> getSettings() {
        AttendanceSettingsDto settings = settingsService.getCurrentSettings();
        return ResponseEntity.ok(ApiResponse.success("Fetched settings", settings));
    }

    @PutMapping
    @Operation(summary = "Update attendance settings (Admin/HR)")
    public ResponseEntity<ApiResponse<AttendanceSettingsDto>> updateSettings(
            @Valid @RequestBody AttendanceSettingsDto request) {
        AttendanceSettingsDto updated = settingsService.updateSettings(request);
        return ResponseEntity.ok(ApiResponse.success("Settings updated successfully", updated));
    }
}
