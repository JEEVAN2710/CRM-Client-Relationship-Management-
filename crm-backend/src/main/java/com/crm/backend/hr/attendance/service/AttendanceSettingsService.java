package com.crm.backend.hr.attendance.service;

import com.crm.backend.hr.attendance.dto.AttendanceSettingsDto;
import com.crm.backend.hr.attendance.entity.AttendanceSettings;
import com.crm.backend.hr.attendance.mapper.AttendanceSettingsMapper;
import com.crm.backend.hr.attendance.repository.AttendanceSettingsRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class AttendanceSettingsService {
    
    private final AttendanceSettingsRepository repository;
    private final AttendanceSettingsMapper mapper;
    
    @Transactional
    public AttendanceSettingsDto getCurrentSettings() {
        return mapper.toDto(getOrCreateSettings());
    }
    
    @Transactional
    public AttendanceSettingsDto updateSettings(AttendanceSettingsDto dto) {
        AttendanceSettings settings = getOrCreateSettings();
        mapper.updateEntity(settings, dto);
        AttendanceSettings saved = repository.save(settings);
        log.info("Attendance settings updated successfully.");
        return mapper.toDto(saved);
    }
    
    public AttendanceSettings getOrCreateSettings() {
        List<AttendanceSettings> all = repository.findAll();
        if (all.isEmpty()) {
            AttendanceSettings defaultSettings = new AttendanceSettings();
            defaultSettings.setOfficeStartTime(LocalTime.of(9, 0));
            defaultSettings.setOfficeEndTime(LocalTime.of(18, 0));
            defaultSettings.setWorkingHoursRequired(new BigDecimal("8.0"));
            defaultSettings.setLateAfterTime(LocalTime.of(9, 15));
            return repository.save(defaultSettings);
        }
        return all.get(0);
    }
}
