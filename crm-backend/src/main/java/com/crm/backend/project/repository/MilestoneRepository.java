package com.crm.backend.project.repository;

import com.crm.backend.project.entity.ProjectMilestone;
import com.crm.backend.project.entity.enums.MilestoneStatus;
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
public interface MilestoneRepository extends JpaRepository<ProjectMilestone, Long>, JpaSpecificationExecutor<ProjectMilestone> {

    List<ProjectMilestone> findByProjectIdAndIsDeletedFalseOrderBySequenceNumberAscStartDateAsc(Long projectId);
    
    List<ProjectMilestone> findByProjectIdAndIsDeletedFalse(Long projectId);

    Optional<ProjectMilestone> findByIdAndIsDeletedFalse(Long id);

    @Query("SELECT m FROM ProjectMilestone m WHERE m.project.id = :projectId AND m.isDeleted = false " +
            "AND (:search IS NULL OR LOWER(m.title) LIKE LOWER(CONCAT('%', :search, '%')) OR LOWER(m.description) LIKE LOWER(CONCAT('%', :search, '%'))) " +
            "AND (:status IS NULL OR m.status = :status) " +
            "AND (:priority IS NULL OR m.priority = :priority) " +
            "AND (:ownerId IS NULL OR m.owner.id = :ownerId) " +
            "AND (CAST(:dateFrom AS date) IS NULL OR m.plannedEndDate >= :dateFrom) " +
            "AND (CAST(:dateTo AS date) IS NULL OR m.plannedEndDate <= :dateTo)")
    Page<ProjectMilestone> searchMilestones(@Param("projectId") Long projectId,
                                            @Param("search") String search,
                                            @Param("status") MilestoneStatus status,
                                            @Param("priority") com.crm.backend.project.entity.enums.MilestonePriority priority,
                                            @Param("ownerId") Long ownerId,
                                            @Param("dateFrom") LocalDate dateFrom,
                                            @Param("dateTo") LocalDate dateTo,
                                            Pageable pageable);

    long countByProjectIdAndIsDeletedFalse(Long projectId);

    long countByProjectIdAndStatusAndIsDeletedFalse(Long projectId, MilestoneStatus status);

    @Query("SELECT COUNT(m) FROM ProjectMilestone m WHERE m.project.id = :projectId AND m.isDeleted = false " +
            "AND m.plannedEndDate < CURRENT_DATE AND m.status NOT IN ('COMPLETED', 'CANCELLED')")
    long countDelayedMilestones(@Param("projectId") Long projectId);

    @Query("SELECT AVG(m.completionPercentage) FROM ProjectMilestone m WHERE m.project.id = :projectId AND m.isDeleted = false")
    Optional<Double> getAverageCompletionPercentage(@Param("projectId") Long projectId);

    @Query("SELECT COUNT(m) FROM ProjectMilestone m WHERE m.project.id = :projectId AND m.isDeleted = false " +
            "AND m.plannedEndDate >= CURRENT_DATE AND m.plannedEndDate <= :endDate AND m.status NOT IN ('COMPLETED', 'CANCELLED')")
    long countUpcomingMilestones(@Param("projectId") Long projectId, @Param("endDate") LocalDate endDate);

    @Query("SELECT MAX(m.sequenceNumber) FROM ProjectMilestone m WHERE m.project.id = :projectId AND m.isDeleted = false")
    Optional<Integer> findMaxSequenceNumberByProjectId(@Param("projectId") Long projectId);

    List<ProjectMilestone> findByPlannedEndDateBetweenAndIsDeletedFalse(LocalDate start, LocalDate end);

    List<ProjectMilestone> findByOwnerIdAndIsDeletedFalse(Long employeeId);
}
