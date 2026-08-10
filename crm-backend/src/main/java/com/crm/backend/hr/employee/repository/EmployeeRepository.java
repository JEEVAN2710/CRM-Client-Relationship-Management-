package com.crm.backend.hr.employee.repository;

import com.crm.backend.hr.employee.entity.Employee;
import com.crm.backend.hr.employee.enums.EmploymentStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface EmployeeRepository extends JpaRepository<Employee, Long>, JpaSpecificationExecutor<Employee> {

    Optional<Employee> findByIdAndIsDeletedFalse(Long id);

    Optional<Employee> findByUserIdAndIsDeletedFalse(Long userId);

    boolean existsByUserIdAndIsDeletedFalse(Long userId);

    boolean existsByEmailAndIsDeletedFalse(String email);

    boolean existsByEmailAndIsDeletedFalseAndIdNot(String email, Long id);

    Optional<Employee> findByEmployeeCodeAndIsDeletedFalse(String employeeCode);

    Page<Employee> findAllByIsDeletedFalse(Pageable pageable);

    List<Employee> findAllByIsDeletedFalse();

    long countByIsDeletedFalse();

    long countByIsDeletedFalseAndEmploymentStatus(EmploymentStatus status);

    @Query("SELECT DISTINCT e.department FROM Employee e WHERE e.isDeleted = false AND e.department IS NOT NULL")
    List<String> findAllDistinctDepartments();

    @Query("SELECT COUNT(DISTINCT e.department) FROM Employee e WHERE e.isDeleted = false AND e.department IS NOT NULL")
    long countDistinctDepartments();

    @Query("SELECT COUNT(e) FROM Employee e WHERE e.isDeleted = false AND e.joiningDate >= :date")
    long countNewJoiners(@Param("date") LocalDate date);

    @Query("SELECT e.department, COUNT(e) FROM Employee e WHERE e.isDeleted = false AND e.department IS NOT NULL GROUP BY e.department")
    List<Object[]> countEmployeesByDepartment();
}
