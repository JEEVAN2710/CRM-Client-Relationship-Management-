package com.crm.backend.customer.dto;

import com.crm.backend.customer.entity.CustomerStatus;
import com.crm.backend.customer.entity.CustomerType;
import lombok.*;

import java.time.LocalDateTime;

/**
 * Lightweight DTO used in paginated list views and search results.
 * Omits heavy fields like full addresses and notes to reduce payload size.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CustomerSummaryResponse {

    private Long id;
    private String customerCode;
    private String companyName;
    private String contactPerson;
    private String email;
    private String phone;
    private String industry;
    private String city;
    private String country;
    private CustomerType customerType;
    private CustomerStatus status;
    private String assignedUserName;
    private LocalDateTime createdAt;
}


