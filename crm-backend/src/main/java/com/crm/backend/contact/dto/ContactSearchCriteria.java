package com.crm.backend.contact.dto;

import com.crm.backend.contact.entity.ContactStatus;
import com.crm.backend.contact.entity.PreferredCommunication;
import lombok.*;

/**
 * Filter and search criteria payload for Contact queries.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ContactSearchCriteria {

    private String contactCode;
    private String firstName;
    private String lastName;
    private String email;
    private String phone;
    private String designation;
    private String department;
    private String customerName;
    private Long customerId;
    private ContactStatus status;
    private PreferredCommunication preferredCommunication;
}


