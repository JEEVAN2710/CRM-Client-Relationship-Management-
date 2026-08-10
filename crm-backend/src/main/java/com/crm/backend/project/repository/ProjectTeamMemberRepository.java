package com.crm.backend.project.repository;

import com.crm.backend.project.entity.ProjectTeamMember;
import com.crm.backend.project.entity.enums.ProjectRole;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProjectTeamMemberRepository extends JpaRepository<ProjectTeamMember, Long> {

    List<ProjectTeamMember> findByProjectIdAndIsDeletedFalse(Long projectId);

    List<ProjectTeamMember> findByProjectIdAndActiveAndIsDeletedFalse(Long projectId, boolean active);

    List<ProjectTeamMember> findByEmployeeIdAndIsDeletedFalse(Long employeeId);

    Optional<ProjectTeamMember> findByProjectIdAndEmployeeIdAndIsDeletedFalse(Long projectId, Long employeeId);

    boolean existsByProjectIdAndEmployeeIdAndIsDeletedFalse(Long projectId, Long employeeId);

    boolean existsByProjectIdAndProjectRoleAndActiveAndIsDeletedFalse(Long projectId, ProjectRole role, boolean active);

    long countByProjectIdAndActiveAndIsDeletedFalse(Long projectId, boolean active);

    @Query("SELECT ptm FROM ProjectTeamMember ptm " +
           "JOIN FETCH ptm.employee e " +
           "WHERE ptm.project.id = :projectId AND ptm.isDeleted = false " +
           "AND (:search IS NULL OR LOWER(e.firstName) LIKE LOWER(CONCAT('%', :search, '%')) " +
           "     OR LOWER(e.lastName) LIKE LOWER(CONCAT('%', :search, '%'))) " +
           "AND (:department IS NULL OR e.department = :department) " +
           "AND (:role IS NULL OR ptm.projectRole = :role) " +
           "AND (:active IS NULL OR ptm.active = :active)")
    Page<ProjectTeamMember> searchTeamMembers(
            @Param("projectId") Long projectId,
            @Param("search") String search,
            @Param("department") String department,
            @Param("role") ProjectRole role,
            @Param("active") Boolean active,
            Pageable pageable);

    @Query("SELECT COUNT(ptm) FROM ProjectTeamMember ptm " +
           "WHERE ptm.project.id = :projectId AND ptm.active = true AND ptm.isDeleted = false " +
           "AND ptm.projectRole = :role")
    long countByProjectAndRole(@Param("projectId") Long projectId, @Param("role") ProjectRole role);

    @Query("SELECT AVG(ptm.allocationPercentage) FROM ProjectTeamMember ptm " +
           "WHERE ptm.project.id = :projectId AND ptm.active = true AND ptm.isDeleted = false")
    Double avgAllocationByProject(@Param("projectId") Long projectId);
}
