package com.crm.backend.hr.attendance.entity;

import com.crm.backend.common.BaseEntity;
import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalTime;

@Entity
@Table(name = "attendance_settings")
@Data
@EqualsAndHashCode(callSuper = true)
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AttendanceSettings extends BaseEntity {

    @Column(name = "office_start_time")
    private LocalTime officeStartTime;

    @Column(name = "office_end_time")
    private LocalTime officeEndTime;

    @Column(name = "working_hours_required")
    private BigDecimal workingHoursRequired;

    @Column(name = "late_after_time")
    private LocalTime lateAfterTime;

    @org.hibernate.annotations.JdbcTypeCode(org.hibernate.type.SqlTypes.JSON)
    @Column(name = "holidays", columnDefinition = "jsonb")
    private java.util.List<String> holidays;

    @org.hibernate.annotations.JdbcTypeCode(org.hibernate.type.SqlTypes.JSON)
    @Column(name = "working_saturdays", columnDefinition = "jsonb")
    private java.util.List<String> workingSaturdays;
}
