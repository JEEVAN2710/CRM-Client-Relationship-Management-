package com.crm.backend.deal.entity;

import com.crm.backend.auth.entity.User;
import com.crm.backend.common.BaseEntity;
import com.crm.backend.contact.entity.Contact;
import com.crm.backend.customer.entity.Customer;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.SQLRestriction;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;

@Entity
@Table(name = "deals")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@SQLRestriction("is_deleted = false")
public class Deal extends BaseEntity {

    @Column(name = "deal_code", nullable = false, unique = true, length = 20)
    private String dealCode;

    @Column(name = "title", nullable = false, length = 150)
    private String title;

    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "customer_id", nullable = false)
    private Customer customer;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "contact_id")
    private Contact contact;

    @Column(name = "value", nullable = false, precision = 15, scale = 2)
    private BigDecimal value;

    @Column(name = "probability", nullable = false)
    private Integer probability;

    @Column(name = "expected_revenue", nullable = false, precision = 15, scale = 2)
    private BigDecimal expectedRevenue;

    @Enumerated(EnumType.STRING)
    @Column(name = "stage", nullable = false, length = 30)
    @Builder.Default
    private DealStage stage = DealStage.PROSPECTING;

    @Column(name = "close_date")
    private LocalDate closeDate;

    @Column(name = "actual_close_date")
    private LocalDate actualCloseDate;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "assigned_to_id")
    private User assignedTo;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 30)
    @Builder.Default
    private DealStatus status = DealStatus.ACTIVE;

    @Column(name = "loss_reason", length = 255)
    private String lossReason;

    @PrePersist
    @PreUpdate
    public void calculateExpectedRevenue() {
        if (value != null && probability != null) {
            this.expectedRevenue = value.multiply(BigDecimal.valueOf(probability))
                    .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
        } else {
            this.expectedRevenue = BigDecimal.ZERO;
        }
    }
}


