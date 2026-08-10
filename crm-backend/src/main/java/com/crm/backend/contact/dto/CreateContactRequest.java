package com.crm.backend.contact.dto;

import com.crm.backend.contact.entity.ContactStatus;
import com.crm.backend.contact.entity.PreferredCommunication;
import jakarta.validation.constraints.*;
import lombok.*;

import java.time.LocalDate;

/**
 * DTO request payload for creating a new Contact.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateContactRequest {

    @NotBlank(message = "First name is required")
    @Size(max = 50, message = "First name must not exceed 50 characters")
    private String firstName;

    @NotBlank(message = "Last name is required")
    @Size(max = 50, message = "Last name must not exceed 50 characters")
    private String lastName;

    @Size(max = 100, message = "Designation must not exceed 100 characters")
    private String designation;

    @Size(max = 100, message = "Department must not exceed 100 characters")
    private String department;

    @Email(message = "Email must be a valid email address")
    @Size(max = 150, message = "Email must not exceed 150 characters")
    private String email;

    @Pattern(regexp = "^$|^\\+?[0-9]{7,15}$", message = "Phone format is invalid")
    private String phone;

    @Pattern(regexp = "^$|^\\+?[0-9]{7,15}$", message = "Mobile format is invalid")
    private String mobile;

    @Size(max = 255, message = "LinkedIn URL must not exceed 255 characters")
    private String linkedinUrl;

    private LocalDate birthday;

    private PreferredCommunication preferredCommunication;

    private Boolean isPrimary;

    private ContactStatus status;

    private String notes;

    @NotNull(message = "Customer ID is required")
    private Long customerId;
}


