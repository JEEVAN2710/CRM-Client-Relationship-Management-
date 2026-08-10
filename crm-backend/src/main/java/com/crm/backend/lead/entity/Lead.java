package com.crm.backend.lead.entity;

import com.crm.backend.auth.entity.User;
import com.crm.backend.common.BaseEntity;
import com.crm.backend.customer.entity.Customer;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(
        name = "leads",
        indexes = {
                @Index(name = "idx_lead_code", columnList = "lead_code", unique = true),
                @Index(name = "idx_lead_email", columnList = "email"),
                @Index(name = "idx_lead_status", columnList = "status"),
                @Index(name = "idx_lead_assigned_to", columnList = "assigned_to_id"),
                @Index(name = "idx_lead_converted", columnList = "converted")
        }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Lead extends BaseEntity {

    @Column(name = "lead_code", nullable = false, unique = true, length = 20)
    private String leadCode;

    @Column(name = "company_name", nullable = false, length = 100)
    private String companyName;

    @Column(name = "first_name", nullable = false, length = 50)
    private String firstName;

    @Column(name = "last_name", nullable = false, length = 50)
    private String lastName;

    @Column(name = "email", nullable = false, length = 100)
    private String email;

    @Column(name = "phone", nullable = false, length = 20)
    private String phone;

    @Column(name = "website", length = 150)
    private String website;

    @Column(name = "industry", length = 50)
    private String industry;

    @Enumerated(EnumType.STRING)
    @Column(name = "lead_source", nullable = false, length = 30)
    private LeadSource leadSource;

    @Column(name = "estimated_value")
    private BigDecimal estimatedValue;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "assigned_to_id")
    private User assignedTo;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 30)
    private LeadStatus status;

    @Enumerated(EnumType.STRING)
    @Column(name = "rating", length = 30)
    private LeadRating rating;

    @Column(name = "city", length = 100)
    private String city;

    @Column(name = "state", length = 100)
    private String state;

    @Column(name = "country", length = 100)
    private String country;

    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    @Column(name = "converted", nullable = false)
    @Builder.Default
    private boolean converted = false;

    @Column(name = "converted_date")
    private LocalDateTime convertedDate;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "converted_customer_id")
    private Customer convertedCustomer;
}


