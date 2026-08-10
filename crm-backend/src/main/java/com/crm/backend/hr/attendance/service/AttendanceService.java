package com.crm.backend.hr.attendance.service;

import com.crm.backend.activity.service.ActivityLogService;
import com.crm.backend.auth.entity.User;
import com.crm.backend.auth.repository.UserRepository;
import com.crm.backend.exception.ResourceNotFoundException;
import com.crm.backend.hr.attendance.dto.AttendanceResponseDto;
import com.crm.backend.hr.attendance.dto.CheckInRequestDto;
import com.crm.backend.hr.attendance.entity.Attendance;
import com.crm.backend.hr.attendance.entity.AttendanceSettings;
import com.crm.backend.hr.attendance.entity.AttendanceStatus;
import com.crm.backend.hr.attendance.mapper.AttendanceMapper;
import com.crm.backend.hr.attendance.repository.AttendanceRepository;
import com.crm.backend.hr.employee.dto.EmployeeResponse;
import com.crm.backend.hr.employee.service.EmployeeService;
import com.crm.backend.notification.dto.NotificationCreateDto;
import com.crm.backend.notification.enums.NotificationPriority;
import com.crm.backend.notification.enums.NotificationType;
import com.crm.backend.notification.service.NotificationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.YearMonth;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class AttendanceService {

    private final AttendanceRepository attendanceRepository;
    private final AttendanceMapper attendanceMapper;
    private final AttendanceSettingsService settingsService;
    private final EmployeeService employeeService;
    private final UserRepository userRepository;
    private final ActivityLogService activityLogService;
    private final NotificationService notificationService;

    private User getCurrentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + email));
    }

    private EmployeeResponse getCurrentEmployee(User user) {
        return employeeService.getEmployeeByUserId(user.getId());
    }

    @Transactional
    public AttendanceResponseDto checkIn(CheckInRequestDto request) {
        User user = getCurrentUser();
        EmployeeResponse employee = getCurrentEmployee(user);
        
        LocalDate today = LocalDate.now();
        Optional<Attendance> existing = attendanceRepository.findByEmployeeIdAndAttendanceDate(employee.getId(), today);
        if (existing.isPresent()) {
            throw new RuntimeException("Already checked in today.");
        }

        AttendanceSettings settings = settingsService.getOrCreateSettings();
        LocalDateTime now = LocalDateTime.now();
        LocalTime time = now.toLocalTime();
        
        AttendanceStatus status = AttendanceStatus.PRESENT;
        Integer lateMinutes = 0;
        
        if (time.isAfter(settings.getLateAfterTime())) {
            status = AttendanceStatus.LATE;
            lateMinutes = (int) Duration.between(settings.getLateAfterTime(), time).toMinutes();
            
            NotificationCreateDto notification = new NotificationCreateDto();
            notification.setTitle("Late Check-in Alert");
            notification.setMessage("You have checked in late today by " + lateMinutes + " minutes.");
            notification.setType(NotificationType.SYSTEM);
            notification.setUserId(user.getId());
            notification.setPriority(NotificationPriority.MEDIUM);
            notificationService.createNotification(notification);
        }

        Attendance attendance = Attendance.builder()
                .employeeId(employee.getId())
                .attendanceDate(today)
                .checkInTime(now)
                .status(status)
                .workMode(request.getWorkMode())
                .lateMinutes(lateMinutes)
                .remarks(request.getRemarks())
                .build();
                
        Attendance saved = attendanceRepository.save(attendance);
        activityLogService.logActivity(user.getId(), "CHECK_IN", "User checked in at " + time);
        return attendanceMapper.toResponseDto(saved);
    }

    @Transactional
    public AttendanceResponseDto checkOut() {
        User user = getCurrentUser();
        EmployeeResponse employee = getCurrentEmployee(user);
        LocalDate today = LocalDate.now();
        
        Attendance attendance = attendanceRepository.findByEmployeeIdAndAttendanceDate(employee.getId(), today)
                .orElseThrow(() -> new RuntimeException("No check-in record found for today."));
                
        if (attendance.getCheckOutTime() != null) {
            throw new RuntimeException("Already checked out for today.");
        }
        
        LocalDateTime now = LocalDateTime.now();
        attendance.setCheckOutTime(now);
        
        // Calculate hours
        Duration duration = Duration.between(attendance.getCheckInTime(), now);
        long minutes = duration.toMinutes();
        BigDecimal hours = BigDecimal.valueOf(minutes).divide(BigDecimal.valueOf(60), 2, RoundingMode.HALF_UP);
        
        attendance.setWorkingHours(hours);
        
        AttendanceSettings settings = settingsService.getOrCreateSettings();
        BigDecimal required = settings.getWorkingHoursRequired();
        
        if (hours.compareTo(required) > 0) {
            attendance.setOvertimeHours(hours.subtract(required));
        } else {
            attendance.setOvertimeHours(BigDecimal.ZERO);
        }
        
        Attendance saved = attendanceRepository.save(attendance);
        activityLogService.logActivity(user.getId(), "CHECK_OUT", "User checked out at " + now.toLocalTime());
        return attendanceMapper.toResponseDto(saved);
    }

    @Transactional(readOnly = true)
    public List<AttendanceResponseDto> getMyAttendance(LocalDate startDate, LocalDate endDate) {
        User user = getCurrentUser();
        EmployeeResponse employee = getCurrentEmployee(user);
        return attendanceRepository.findByEmployeeIdAndAttendanceDateBetween(employee.getId(), startDate, endDate)
                .stream().map(attendanceMapper::toResponseDto).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<AttendanceResponseDto> getAllAttendanceByDate(LocalDate date) {
        return attendanceRepository.findByAttendanceDate(date)
                .stream().map(attendanceMapper::toResponseDto).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<AttendanceResponseDto> getAllAttendanceByMonth(int month, int year) {
        YearMonth yearMonth = YearMonth.of(year, month);
        LocalDate startDate = yearMonth.atDay(1);
        LocalDate endDate = yearMonth.atEndOfMonth();
        return attendanceRepository.findByAttendanceDateBetween(startDate, endDate)
                .stream().map(attendanceMapper::toResponseDto).collect(Collectors.toList());
    }

    @Transactional
    public AttendanceResponseDto regularizeAttendance(Long attendanceId, LocalDateTime newCheckIn, LocalDateTime newCheckOut, String reason) {
        User user = getCurrentUser();
        Attendance attendance = attendanceRepository.findById(attendanceId)
                .orElseThrow(() -> new ResourceNotFoundException("Attendance record not found"));
                
        if (newCheckIn != null) attendance.setCheckInTime(newCheckIn);
        if (newCheckOut != null) attendance.setCheckOutTime(newCheckOut);
        
        attendance.setRemarks(reason);
        
        if (attendance.getCheckInTime() != null && attendance.getCheckOutTime() != null) {
             Duration duration = Duration.between(attendance.getCheckInTime(), attendance.getCheckOutTime());
             long minutes = duration.toMinutes();
             BigDecimal hours = BigDecimal.valueOf(minutes).divide(BigDecimal.valueOf(60), 2, RoundingMode.HALF_UP);
             attendance.setWorkingHours(hours);
        }
        
        Attendance saved = attendanceRepository.save(attendance);
        activityLogService.logActivity(user.getId(), "REGULARIZE", "Attendance regularized for ID: " + attendanceId);
        return attendanceMapper.toResponseDto(saved);
    }
}
