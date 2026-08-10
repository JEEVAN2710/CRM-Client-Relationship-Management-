package com.crm.backend.meeting.repository;

import com.crm.backend.meeting.entity.Meeting;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;


@Repository
public interface MeetingRepository extends JpaRepository<Meeting, Long> {
    
    List<Meeting> findByOrganizerId(Long organizerId);
    
    @Query("SELECT m FROM Meeting m JOIN m.participantIds p WHERE p = :participantId")
    List<Meeting> findByParticipantId(@Param("participantId") Long participantId);
    
    @Query("SELECT m FROM Meeting m WHERE m.startTime >= :startOfDay AND m.startTime < :endOfDay")
    List<Meeting> findMeetingsForToday(@Param("startOfDay") LocalDateTime startOfDay, @Param("endOfDay") LocalDateTime endOfDay);
    
    @Query("SELECT m FROM Meeting m WHERE m.startTime >= :now ORDER BY m.startTime ASC")
    List<Meeting> findUpcomingMeetings(@Param("now") LocalDateTime now);
    
    @Query("SELECT m FROM Meeting m WHERE m.startTime >= :startDate AND m.endTime <= :endDate")
    List<Meeting> findMeetingsInDateRange(@Param("startDate") LocalDateTime startDate, @Param("endDate") LocalDateTime endDate);

    @Query("SELECT DISTINCT m FROM Meeting m LEFT JOIN m.participantIds p WHERE m.organizerId = :userId OR p = :userId")
    List<Meeting> findPersonalMeetings(@Param("userId") Long userId);
}


