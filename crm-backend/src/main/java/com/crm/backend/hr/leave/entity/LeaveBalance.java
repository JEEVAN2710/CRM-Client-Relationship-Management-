package com.crm.backend.hr.leave.entity;

import com.crm.backend.common.BaseEntity;
import com.crm.backend.hr.employee.entity.Employee;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import java.math.BigDecimal;

@Entity
@Table(name = "leave_balances", uniqueConstraints = {
    @UniqueConstraint(columnNames = {"employee_id", "year"})
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class LeaveBalance extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "employee_id", nullable = false)
    @com.fasterxml.jackson.annotation.JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private Employee employee;

    @Column(name = "paid_leave_balance", precision = 5, scale = 2)
    private BigDecimal paidLeaveBalance = BigDecimal.ZERO;

    @Column(name = "unpaid_leave_taken", precision = 5, scale = 2)
    private BigDecimal unpaidLeaveTaken = BigDecimal.ZERO;

    @Column(name = "year", nullable = false)
    private Integer year;
}
