package com.crm.backend.hr.attendance.mapper;

import com.crm.backend.hr.attendance.dto.AttendanceSettingsDto;
import com.crm.backend.hr.attendance.entity.AttendanceSettings;
import org.springframework.stereotype.Component;

@Component
public class AttendanceSettingsMapper {
    
    public AttendanceSettingsDto toDto(AttendanceSettings settings) {
        if (settings == null) {
            return null;
        }
        AttendanceSettingsDto dto = new AttendanceSettingsDto();
        dto.setId(settings.getId());
        dto.setOfficeStartTime(settings.getOfficeStartTime());
        dto.setOfficeEndTime(settings.getOfficeEndTime());
        dto.setWorkingHoursRequired(settings.getWorkingHoursRequired());
        dto.setLateAfterTime(settings.getLateAfterTime());
        dto.setHolidays(settings.getHolidays());
        dto.setWorkingSaturdays(settings.getWorkingSaturdays());
        return dto;
    }

    public AttendanceSettings toEntity(AttendanceSettingsDto dto) {
        if (dto == null) {
            return null;
        }
        AttendanceSettings settings = new AttendanceSettings();
        settings.setId(dto.getId());
        settings.setOfficeStartTime(dto.getOfficeStartTime());
        settings.setOfficeEndTime(dto.getOfficeEndTime());
        settings.setWorkingHoursRequired(dto.getWorkingHoursRequired());
        settings.setLateAfterTime(dto.getLateAfterTime());
        settings.setHolidays(dto.getHolidays());
        settings.setWorkingSaturdays(dto.getWorkingSaturdays());
        return settings;
    }

    public void updateEntity(AttendanceSettings settings, AttendanceSettingsDto dto) {
        if (settings == null || dto == null) {
            return;
        }
        settings.setOfficeStartTime(dto.getOfficeStartTime());
        settings.setOfficeEndTime(dto.getOfficeEndTime());
        settings.setWorkingHoursRequired(dto.getWorkingHoursRequired());
        settings.setLateAfterTime(dto.getLateAfterTime());
        settings.setHolidays(dto.getHolidays());
        settings.setWorkingSaturdays(dto.getWorkingSaturdays());
    }
}
