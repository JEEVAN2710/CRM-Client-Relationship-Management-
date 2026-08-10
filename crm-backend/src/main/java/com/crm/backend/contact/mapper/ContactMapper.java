package com.crm.backend.contact.mapper;

import com.crm.backend.contact.dto.ContactResponse;
import com.crm.backend.contact.dto.ContactSummaryResponse;
import com.crm.backend.contact.entity.Contact;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.stream.Collectors;

/**
 * Component responsible for mapping {@link Contact} entities to DTO responses.
 * Entities are never exposed directly outside the service layer.
 */
@Component
public class ContactMapper {

    /**
     * Maps a {@link Contact} entity to a full {@link ContactResponse} DTO.
     *
     * @param contact entity to map
     * @return ContactResponse DTO
     */
    public ContactResponse toResponse(Contact contact) {
        if (contact == null) {
            return null;
        }
        return ContactResponse.builder()
                .id(contact.getId())
                .contactCode(contact.getContactCode())
                .firstName(contact.getFirstName())
                .lastName(contact.getLastName())
                .designation(contact.getDesignation())
                .department(contact.getDepartment())
                .email(contact.getEmail())
                .phone(contact.getPhone())
                .mobile(contact.getMobile())
                .linkedinUrl(contact.getLinkedinUrl())
                .birthday(contact.getBirthday())
                .preferredCommunication(contact.getPreferredCommunication())
                .isPrimary(contact.isPrimary())
                .status(contact.getStatus())
                .notes(contact.getNotes())
                .customerId(contact.getCustomer() != null ? contact.getCustomer().getId() : null)
                .customerCode(contact.getCustomer() != null ? contact.getCustomer().getCustomerCode() : null)
                .companyName(contact.getCustomer() != null ? contact.getCustomer().getCompanyName() : null)
                .deleted(contact.isDeleted())
                .createdAt(contact.getCreatedAt())
                .updatedAt(contact.getUpdatedAt())
                .createdBy(contact.getCreatedBy())
                .updatedBy(contact.getUpdatedBy())
                .build();
    }

    /**
     * Maps a {@link Contact} entity to a lightweight {@link ContactSummaryResponse} DTO.
     *
     * @param contact entity to map
     * @return ContactSummaryResponse DTO
     */
    public ContactSummaryResponse toSummaryResponse(Contact contact) {
        if (contact == null) {
            return null;
        }
        return ContactSummaryResponse.builder()
                .id(contact.getId())
                .contactCode(contact.getContactCode())
                .firstName(contact.getFirstName())
                .lastName(contact.getLastName())
                .designation(contact.getDesignation())
                .department(contact.getDepartment())
                .email(contact.getEmail())
                .phone(contact.getPhone())
                .preferredCommunication(contact.getPreferredCommunication())
                .isPrimary(contact.isPrimary())
                .status(contact.getStatus())
                .customerId(contact.getCustomer() != null ? contact.getCustomer().getId() : null)
                .companyName(contact.getCustomer() != null ? contact.getCustomer().getCompanyName() : null)
                .createdAt(contact.getCreatedAt())
                .build();
    }

    /**
     * Maps a list of {@link Contact} entities to a list of {@link ContactSummaryResponse} DTOs.
     *
     * @param contacts list of entities
     * @return list of summary DTOs
     */
    public List<ContactSummaryResponse> toSummaryResponseList(List<Contact> contacts) {
        return contacts.stream()
                .map(this::toSummaryResponse)
                .collect(Collectors.toList());
    }
}


