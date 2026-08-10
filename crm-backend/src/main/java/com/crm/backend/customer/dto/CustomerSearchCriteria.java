package com.crm.backend.customer.dto;

import com.crm.backend.customer.entity.CustomerStatus;
import com.crm.backend.customer.entity.CustomerType;
import lombok.*;

/**
 * Search criteria DTO for filtering customers dynamically.
 * All fields are optional; null fields are excluded from the query.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CustomerSearchCriteria {

    /** Partial match against companyName */
    private String companyName;

    /** Exact match against customerCode */
    private String customerCode;

    /** Partial match against contactPerson */
    private String contactPerson;

    /** Partial match against email */
    private String email;

    /** Partial match against phone */
    private String phone;

    /** Partial match against industry */
    private String industry;

    /** Filter by assigned user ID */
    private Long assignedUserId;

    /** Filter by CustomerStatus */
    private CustomerStatus status;

    /** Filter by CustomerType */
    private CustomerType customerType;

    /** Filter by country */
    private String country;
}


