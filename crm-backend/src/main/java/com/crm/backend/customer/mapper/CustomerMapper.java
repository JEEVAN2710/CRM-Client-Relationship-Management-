package com.crm.backend.customer.mapper;

import com.crm.backend.customer.dto.CustomerResponse;
import com.crm.backend.customer.dto.CustomerSummaryResponse;
import com.crm.backend.customer.entity.Customer;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.stream.Collectors;

/**
 * Mapper responsible for converting {@link Customer} JPA entities into DTOs.
 * Entities are never exposed directly outside the service layer.
 */
@Component
public class CustomerMapper {

    /**
     * Maps a {@link Customer} entity to a full {@link CustomerResponse} DTO.
     *
     * @param customer the customer entity
     * @return populated CustomerResponse DTO
     */
    public CustomerResponse toResponse(Customer customer) {
        if (customer == null) {
            return null;
        }
        return CustomerResponse.builder()
                .id(customer.getId())
                .customerCode(customer.getCustomerCode())
                .companyName(customer.getCompanyName())
                .contactPerson(customer.getContactPerson())
                .email(customer.getEmail())
                .phone(customer.getPhone())
                .website(customer.getWebsite())
                .industry(customer.getIndustry())
                .gstNumber(customer.getGstNumber())
                .billingAddress(customer.getBillingAddress())
                .shippingAddress(customer.getShippingAddress())
                .city(customer.getCity())
                .state(customer.getState())
                .country(customer.getCountry())
                .postalCode(customer.getPostalCode())
                .customerType(customer.getCustomerType())
                .status(customer.getStatus())
                .assignedUserId(customer.getAssignedUser() != null ? customer.getAssignedUser().getId() : null)
                .assignedUserName(customer.getAssignedUser() != null
                        ? customer.getAssignedUser().getFirstName() + " " + customer.getAssignedUser().getLastName()
                        : null)
                .notes(customer.getNotes())
                .deleted(customer.isDeleted())
                .createdAt(customer.getCreatedAt())
                .updatedAt(customer.getUpdatedAt())
                .createdBy(customer.getCreatedBy())
                .updatedBy(customer.getUpdatedBy())
                .build();
    }

    /**
     * Maps a {@link Customer} entity to a lightweight {@link CustomerSummaryResponse} DTO.
     *
     * @param customer the customer entity
     * @return populated CustomerSummaryResponse DTO
     */
    public CustomerSummaryResponse toSummaryResponse(Customer customer) {
        if (customer == null) {
            return null;
        }
        return CustomerSummaryResponse.builder()
                .id(customer.getId())
                .customerCode(customer.getCustomerCode())
                .companyName(customer.getCompanyName())
                .contactPerson(customer.getContactPerson())
                .email(customer.getEmail())
                .phone(customer.getPhone())
                .industry(customer.getIndustry())
                .city(customer.getCity())
                .country(customer.getCountry())
                .customerType(customer.getCustomerType())
                .status(customer.getStatus())
                .assignedUserName(customer.getAssignedUser() != null
                        ? customer.getAssignedUser().getFirstName() + " " + customer.getAssignedUser().getLastName()
                        : null)
                .createdAt(customer.getCreatedAt())
                .build();
    }

    /**
     * Converts a list of {@link Customer} entities to a list of {@link CustomerSummaryResponse} DTOs.
     *
     * @param customers list of customer entities
     * @return list of summary DTOs
     */
    public List<CustomerSummaryResponse> toSummaryResponseList(List<Customer> customers) {
        return customers.stream()
                .map(this::toSummaryResponse)
                .collect(Collectors.toList());
    }
}


