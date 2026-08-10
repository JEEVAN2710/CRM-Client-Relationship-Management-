package com.crm.backend.customer.entity;

import com.crm.backend.auth.entity.User;
import com.crm.backend.common.BaseEntity;
import jakarta.persistence.*;
import lombok.*;

/**
 * JPA entity representing a Customer record in the CRM system.
 * Extends {@link BaseEntity} to inherit auditing fields (createdAt, updatedAt, createdBy, updatedBy, isDeleted).
 * Maps to the {@code customers} database table.
 */
@Entity
@Table(
        name = "customers",
        indexes = {
                @Index(name = "idx_customer_code", columnList = "customer_code", unique = true),
                @Index(name = "idx_customer_email", columnList = "email"),
                @Index(name = "idx_customer_company", columnList = "company_name")
        }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Customer extends BaseEntity {

    /**
     * Auto-generated unique customer code in format CUST-000001.
     */
    @Column(name = "customer_code", nullable = false, unique = true, length = 20)
    private String customerCode;

    /**
     * Name of the company or business entity.
     */
    @Column(name = "company_name", nullable = false, length = 150)
    private String companyName;

    /**
     * Primary contact person name at the customer organization.
     */
    @Column(name = "contact_person", nullable = false, length = 100)
    private String contactPerson;

    /**
     * Unique business email address for the customer.
     */
    @Column(name = "email", nullable = false, unique = true, length = 150)
    private String email;

    /**
     * Contact phone number.
     */
    @Column(name = "phone", length = 20)
    private String phone;

    /**
     * Business website URL (optional).
     */
    @Column(name = "website", length = 255)
    private String website;

    /**
     * Industry or business sector (e.g., Technology, Finance, Healthcare).
     */
    @Column(name = "industry", length = 100)
    private String industry;

    /**
     * GST (Goods and Services Tax) registration number (optional).
     */
    @Column(name = "gst_number", length = 20)
    private String gstNumber;

    /**
     * Primary billing address.
     */
    @Column(name = "billing_address", length = 500)
    private String billingAddress;

    /**
     * Shipping address (may differ from billing).
     */
    @Column(name = "shipping_address", length = 500)
    private String shippingAddress;

    /**
     * City of the customer's primary location.
     */
    @Column(name = "city", length = 100)
    private String city;

    /**
     * State or province.
     */
    @Column(name = "state", length = 100)
    private String state;

    /**
     * Country of operation.
     */
    @Column(name = "country", length = 100)
    private String country;

    /**
     * Postal or ZIP code.
     */
    @Column(name = "postal_code", length = 20)
    private String postalCode;

    /**
     * Classifies the customer as BUSINESS, INDIVIDUAL, PARTNER, or VENDOR.
     */
    @Enumerated(EnumType.STRING)
    @Column(name = "customer_type", nullable = false, length = 20)
    private CustomerType customerType;

    /**
     * Current lifecycle status of the customer.
     */
    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 20)
    @Builder.Default
    private CustomerStatus status = CustomerStatus.PROSPECT;

    /**
     * The CRM user assigned as the account owner for this customer.
     * ManyToOne relationship referencing the {@link User} entity.
     */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "assigned_user_id", referencedColumnName = "id")
    private User assignedUser;

    /**
     * Free-text notes or additional context about the customer.
     */
    @Column(name = "notes", columnDefinition = "TEXT")
    private String notes;
}


