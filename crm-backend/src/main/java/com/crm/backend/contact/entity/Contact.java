package com.crm.backend.contact.entity;

import com.crm.backend.common.BaseEntity;
import com.crm.backend.customer.entity.Customer;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;

/**
 * JPA entity representing a Contact belonging to a Customer in the CRM.
 * Extends {@link BaseEntity} to inherit auditing fields and soft-delete capabilities.
 */
@Entity
@Table(
        name = "contacts",
        indexes = {
                @Index(name = "idx_contact_code", columnList = "contact_code", unique = true),
                @Index(name = "idx_contact_email", columnList = "email"),
                @Index(name = "idx_contact_customer", columnList = "customer_id"),
                @Index(name = "idx_contact_names", columnList = "first_name, last_name")
        }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Contact extends BaseEntity {

    /**
     * Auto-generated contact code in format CONT-000001.
     */
    @Column(name = "contact_code", nullable = false, unique = true, length = 20)
    private String contactCode;

    @Column(name = "first_name", nullable = false, length = 50)
    private String firstName;

    @Column(name = "last_name", nullable = false, length = 50)
    private String lastName;

    @Column(name = "designation", length = 100)
    private String designation;

    @Column(name = "department", length = 100)
    private String department;

    @Column(name = "email", length = 150)
    private String email;

    @Column(name = "phone", length = 20)
    private String phone;

    @Column(name = "mobile", length = 20)
    private String mobile;

    @Column(name = "linkedin_url", length = 255)
    private String linkedinUrl;

    @Column(name = "birthday")
    private LocalDate birthday;

    @Enumerated(EnumType.STRING)
    @Column(name = "preferred_communication", length = 20)
    @Builder.Default
    private PreferredCommunication preferredCommunication = PreferredCommunication.EMAIL;

    @Builder.Default
    @Column(name = "is_primary", nullable = false)
    private boolean isPrimary = false;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 20)
    @Builder.Default
    private ContactStatus status = ContactStatus.ACTIVE;

    @Column(name = "notes", columnDefinition = "TEXT")
    private String notes;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "customer_id", nullable = false, referencedColumnName = "id")
    private Customer customer;
}


