package com.crm.backend.hr.attendance.service;

import com.crm.backend.hr.attendance.entity.Attendance;
import com.crm.backend.hr.attendance.entity.AttendanceStatus;
import com.crm.backend.hr.attendance.entity.WorkMode;
import com.crm.backend.hr.attendance.repository.AttendanceRepository;
import com.crm.backend.hr.employee.entity.Employee;
import com.crm.backend.hr.employee.repository.EmployeeRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Random;

@Component
@RequiredArgsConstructor
@Slf4j
public class DummyAttendanceSeeder implements CommandLineRunner {

    private final AttendanceRepository attendanceRepository;
    private final EmployeeRepository employeeRepository;

    @Override
    public void run(String... args) {
        try {
            log.info("Checking for dummy attendance records...");
            
            // Only run if we don't have records for August 1st
            LocalDate aug1 = LocalDate.of(2026, 8, 1);
            if (!attendanceRepository.findByAttendanceDate(aug1).isEmpty()) {
                log.info("Dummy records already exist, skipping seed.");
                return;
            }

            List<Employee> employees = employeeRepository.findAllByIsDeletedFalse();
            if (employees.isEmpty()) {
                log.info("No employees found to seed attendance for.");
                return;
            }

            Random rand = new Random();
            
            // Seed from Aug 1 to Aug 5
            for (int day = 1; day <= 5; day++) {
                LocalDate current = LocalDate.of(2026, 8, day);
                
                // Skip weekends for dummy data
                if (current.getDayOfWeek().getValue() >= 6) {
                    continue;
                }

                for (Employee emp : employees) {
                    // Check if existing
                    if (attendanceRepository.findByEmployeeIdAndAttendanceDate(emp.getId(), current).isPresent()) {
                        continue;
                    }

                    int randStatus = rand.nextInt(10); // 0-9
                    AttendanceStatus status;
                    LocalDateTime checkIn = null;
                    LocalDateTime checkOut = null;
                    BigDecimal hours = BigDecimal.ZERO;
                    int lateMins = 0;

                    if (randStatus < 7) {
                        status = AttendanceStatus.PRESENT;
                        checkIn = current.atTime(8 + rand.nextInt(2), rand.nextInt(60));
                        checkOut = current.atTime(17 + rand.nextInt(2), rand.nextInt(60));
                        hours = BigDecimal.valueOf(9.0);
                    } else if (randStatus < 9) {
                        status = AttendanceStatus.LATE;
                        checkIn = current.atTime(10, 15 + rand.nextInt(30));
                        checkOut = current.atTime(18, rand.nextInt(60));
                        hours = BigDecimal.valueOf(8.0);
                        lateMins = 45;
                    } else {
                        status = AttendanceStatus.ABSENT;
                    }

                    Attendance att = Attendance.builder()
                        .employeeId(emp.getId())
                        .attendanceDate(current)
                        .checkInTime(checkIn)
                        .checkOutTime(checkOut)
                        .status(status)
                        .workingHours(hours)
                        .lateMinutes(lateMins)
                        .workMode(rand.nextBoolean() ? WorkMode.OFFICE : WorkMode.REMOTE)
                        .build();

                    attendanceRepository.save(att);
                }
            }
            log.info("Successfully seeded dummy attendance data for August!");
        } catch (Exception e) {
            log.error("Failed to run dummy attendance seeder, ignoring: {}", e.getMessage());
        }
    }
}
