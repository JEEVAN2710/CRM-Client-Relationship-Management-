package com.crm.backend.contact.dto;

import com.crm.backend.contact.entity.ContactStatus;
import com.crm.backend.contact.entity.PreferredCommunication;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * Full detail response DTO for Contact operations.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ContactResponse {

    private Long id;
    private String contactCode;
    private String firstName;
    private String lastName;
    private String designation;
    private String department;
    private String email;
    private String phone;
    private String mobile;
    private String linkedinUrl;
    private LocalDate birthday;
    private PreferredCommunication preferredCommunication;
    private boolean isPrimary;
    private ContactStatus status;
    private String notes;

    /** Parent Customer details summary */
    private Long customerId;
    private String customerCode;
    private String companyName;

    private boolean deleted;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private String createdBy;
    private String updatedBy;
}


