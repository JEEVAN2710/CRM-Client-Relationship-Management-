package com.crm.backend.customer.dto;

import com.crm.backend.customer.entity.CustomerStatus;
import com.crm.backend.customer.entity.CustomerType;
import lombok.*;

import java.time.LocalDateTime;

/**
 * Full DTO response returned for Customer detail views.
 * Never exposes the JPA entity directly.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CustomerResponse {

    private Long id;
    private String customerCode;
    private String companyName;
    private String contactPerson;
    private String email;
    private String phone;
    private String website;
    private String industry;
    private String gstNumber;
    private String billingAddress;
    private String shippingAddress;
    private String city;
    private String state;
    private String country;
    private String postalCode;
    private CustomerType customerType;
    private CustomerStatus status;

    /** Assigned user summary (id + full name) */
    private Long assignedUserId;
    private String assignedUserName;

    private String notes;
    private boolean deleted;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private String createdBy;
    private String updatedBy;
}


