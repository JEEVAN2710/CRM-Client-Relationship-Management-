package com.crm.backend.lead.dto;

import com.crm.backend.lead.entity.LeadRating;
import com.crm.backend.lead.entity.LeadSource;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateLeadRequest {

    @NotBlank(message = "Company Name is required")
    private String companyName;

    @NotBlank(message = "First Name is required")
    private String firstName;

    @NotBlank(message = "Last Name is required")
    private String lastName;

    @NotBlank(message = "Email is required")
    @Email(message = "Email should be valid")
    private String email;

    @NotBlank(message = "Phone is required")
    private String phone;

    private String website;
    private String industry;

    @NotNull(message = "Lead Source is required")
    private LeadSource leadSource;

    private BigDecimal estimatedValue;
    private Long assignedToId;

    private LeadRating rating;
    private String city;
    private String state;
    private String country;
    private String description;
}


