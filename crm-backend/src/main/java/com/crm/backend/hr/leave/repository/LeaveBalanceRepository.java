package com.crm.backend.hr.leave.repository;

import com.crm.backend.hr.leave.entity.LeaveBalance;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.List;

@Repository
public interface LeaveBalanceRepository extends JpaRepository<LeaveBalance, Long> {

    @Query("SELECT b FROM LeaveBalance b WHERE b.employee.id = :employeeId AND b.year = :year AND b.isDeleted = false AND b.employee IS NOT NULL AND b.employee.isDeleted = false")
    Optional<LeaveBalance> findByEmployeeIdAndYear(@Param("employeeId") Long employeeId, @Param("year") Integer year);

    @Query("SELECT b FROM LeaveBalance b WHERE b.year = :year AND b.isDeleted = false AND b.employee IS NOT NULL AND b.employee.isDeleted = false")
    List<LeaveBalance> findByYear(@Param("year") Integer year);
}
