package com.crm.backend.contact.service;

import com.crm.backend.common.PageResponse;
import com.crm.backend.contact.dto.*;
import org.springframework.data.domain.Pageable;

/**
 * Service interface for Contact operations.
 */
public interface ContactService {

    /**
     * Creates a new Contact for a Customer.
     */
    ContactResponse createContact(CreateContactRequest request);

    /**
     * Updates an existing Contact.
     */
    ContactResponse updateContact(Long id, UpdateContactRequest request);

    /**
     * Soft deletes a Contact by ID.
     */
    void deleteContact(Long id);

    /**
     * Retrieves a Contact by ID.
     */
    ContactResponse getContact(Long id);

    /**
     * Retrieves a paginated list of all active contacts.
     */
    PageResponse<ContactSummaryResponse> getAllContacts(Pageable pageable);

    /**
     * Searches contacts dynamically based on search criteria.
     */
    PageResponse<ContactSummaryResponse> searchContacts(ContactSearchCriteria criteria, Pageable pageable);

    /**
     * Retrieves contacts associated with a specific Customer ID.
     */
    PageResponse<ContactSummaryResponse> getContactsByCustomer(Long customerId, Pageable pageable);

    /**
     * Sets a contact as the primary contact for its parent customer.
     * Automatically removes the primary flag from any previous primary contact.
     */
    ContactResponse setPrimaryContact(Long id);
}


