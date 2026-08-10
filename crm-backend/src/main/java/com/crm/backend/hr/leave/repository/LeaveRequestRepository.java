package com.crm.backend.hr.leave.repository;

import com.crm.backend.hr.leave.entity.LeaveRequest;
import com.crm.backend.hr.leave.enums.LeaveStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface LeaveRequestRepository extends JpaRepository<LeaveRequest, Long> {

    @Query("SELECT l FROM LeaveRequest l WHERE l.isDeleted = false AND l.employee IS NOT NULL AND l.employee.isDeleted = false AND EXISTS (SELECT u FROM User u WHERE u.id = l.employee.userId AND u.isDeleted = false)")
    List<LeaveRequest> findAllActive();

    @Query("SELECT l FROM LeaveRequest l WHERE l.employee.id = :employeeId AND l.isDeleted = false AND l.employee.isDeleted = false AND EXISTS (SELECT u FROM User u WHERE u.id = l.employee.userId AND u.isDeleted = false)")
    List<LeaveRequest> findByEmployeeIdActive(@Param("employeeId") Long employeeId);

    @Query("SELECT l FROM LeaveRequest l WHERE l.manager.id = :managerId AND l.isDeleted = false AND l.employee IS NOT NULL AND l.employee.isDeleted = false AND EXISTS (SELECT u FROM User u WHERE u.id = l.employee.userId AND u.isDeleted = false)")
    List<LeaveRequest> findByManagerIdActive(@Param("managerId") Long managerId);

    List<LeaveRequest> findByEmployeeId(Long employeeId);
    List<LeaveRequest> findByManagerId(Long managerId);

    @Query("SELECT COUNT(l) FROM LeaveRequest l WHERE l.status = :status AND l.startDate <= :date AND l.endDate >= :date AND l.isDeleted = false AND l.employee IS NOT NULL AND l.employee.isDeleted = false")
    long countOnLeaveToday(@Param("date") LocalDate date, @Param("status") LeaveStatus status);
}
