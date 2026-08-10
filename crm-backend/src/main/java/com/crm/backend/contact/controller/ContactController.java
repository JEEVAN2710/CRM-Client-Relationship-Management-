package com.crm.backend.contact.controller;

import com.crm.backend.common.ApiResponse;
import com.crm.backend.common.PageResponse;
import com.crm.backend.contact.dto.*;
import com.crm.backend.contact.entity.ContactStatus;
import com.crm.backend.contact.entity.PreferredCommunication;
import com.crm.backend.contact.service.ContactService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

/**
 * Controller exposing RESTful APIs for Contact Management.
 * Governed by Role-Based Access Control (RBAC):
 * - ADMIN: Full Access
 * - MANAGER: Create, Update, Delete, View
 * - SALES: Create, Update, View
 * - SUPPORT: View Only
 */
@RestController
@RequestMapping("/api/contacts")
@RequiredArgsConstructor
@Tag(name = "Contact Management", description = "Endpoints for managing customer contacts, search, and primary contact assignment")
public class ContactController {

    private final ContactService contactService;

    /**
     * Creates a new contact for a customer.
     * Accessible by: ADMIN, MANAGER, SALES
     */
    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'CRM_MANAGER', 'SALES')")
    @Operation(summary = "Create contact", description = "Creates a new contact with auto-generated code CONT-000001 (Admin, Manager, Sales).")
    public ResponseEntity<ApiResponse<ContactResponse>> createContact(@Valid @RequestBody CreateContactRequest request) {
        ContactResponse response = contactService.createContact(request);
        return new ResponseEntity<>(
                ApiResponse.success("Contact created successfully", response),
                HttpStatus.CREATED
        );
    }

    /**
     * Retrieves contact details by ID.
     * Accessible by: ADMIN, MANAGER, SALES, SUPPORT
     */
    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'CRM_MANAGER', 'SALES', 'SUPPORT')")
    @Operation(summary = "Get contact by ID", description = "Fetches complete contact details by contact ID.")
    public ResponseEntity<ApiResponse<ContactResponse>> getContactById(@PathVariable Long id) {
        ContactResponse response = contactService.getContact(id);
        return ResponseEntity.ok(ApiResponse.success("Contact retrieved successfully", response));
    }

    /**
     * Retrieves a paginated list of all active contacts.
     * Accessible by: ADMIN, MANAGER, SALES, SUPPORT
     */
    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'CRM_MANAGER', 'SALES', 'SUPPORT')")
    @Operation(summary = "Get all contacts", description = "Retrieves a paginated list of active contacts.")
    public ResponseEntity<ApiResponse<PageResponse<ContactSummaryResponse>>> getAllContacts(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt") String sort,
            @RequestParam(defaultValue = "desc") String direction) {

        Sort.Direction sortDirection = direction.equalsIgnoreCase(Sort.Direction.ASC.name()) ?
                Sort.Direction.ASC : Sort.Direction.DESC;
        Pageable pageable = PageRequest.of(page, size, Sort.by(sortDirection, resolveSortProperty(sort)));

        PageResponse<ContactSummaryResponse> response = contactService.getAllContacts(pageable);
        return ResponseEntity.ok(ApiResponse.success("Contacts retrieved successfully", response));
    }

    /**
     * Updates an existing contact.
     * Accessible by: ADMIN, MANAGER, SALES
     */
    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'CRM_MANAGER', 'SALES')")
    @Operation(summary = "Update contact", description = "Updates existing contact details by ID (Admin, Manager, Sales).")
    public ResponseEntity<ApiResponse<ContactResponse>> updateContact(
            @PathVariable Long id,
            @Valid @RequestBody UpdateContactRequest request) {

        ContactResponse response = contactService.updateContact(id, request);
        return ResponseEntity.ok(ApiResponse.success("Contact updated successfully", response));
    }

    /**
     * Soft deletes a contact by ID.
     * Accessible by: ADMIN, MANAGER
     */
    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'CRM_MANAGER')")
    @Operation(summary = "Soft delete contact", description = "Soft deletes a contact record by ID (Admin and Manager).")
    public ResponseEntity<ApiResponse<Void>> deleteContact(@PathVariable Long id) {
        contactService.deleteContact(id);
        return ResponseEntity.ok(ApiResponse.success("Contact deleted successfully", null));
    }

    /**
     * Retrieves contacts associated with a specific customer ID.
     * Accessible by: ADMIN, MANAGER, SALES, SUPPORT
     */
    @GetMapping("/customer/{customerId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'CRM_MANAGER', 'SALES', 'SUPPORT')")
    @Operation(summary = "Get contacts by customer", description = "Fetches paginated list of contacts for a customer ID.")
    public ResponseEntity<ApiResponse<PageResponse<ContactSummaryResponse>>> getContactsByCustomer(
            @PathVariable Long customerId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt") String sort,
            @RequestParam(defaultValue = "desc") String direction) {

        Sort.Direction sortDirection = direction.equalsIgnoreCase(Sort.Direction.ASC.name()) ?
                Sort.Direction.ASC : Sort.Direction.DESC;
        Pageable pageable = PageRequest.of(page, size, Sort.by(sortDirection, resolveSortProperty(sort)));

        PageResponse<ContactSummaryResponse> response = contactService.getContactsByCustomer(customerId, pageable);
        return ResponseEntity.ok(ApiResponse.success("Customer contacts retrieved successfully", response));
    }

    /**
     * Sets a contact as the primary contact for its parent customer.
     * Accessible by: ADMIN, MANAGER, SALES
     */
    @PatchMapping("/{id}/primary")
    @PreAuthorize("hasAnyRole('ADMIN', 'CRM_MANAGER', 'SALES')")
    @Operation(summary = "Set primary contact", description = "Sets contact as primary contact for its parent customer (Admin, Manager, Sales).")
    public ResponseEntity<ApiResponse<ContactResponse>> setPrimaryContact(@PathVariable Long id) {
        ContactResponse response = contactService.setPrimaryContact(id);
        return ResponseEntity.ok(ApiResponse.success("Primary contact updated successfully", response));
    }

    /**
     * Dynamically searches contacts based on criteria filters and pagination.
     * Accessible by: ADMIN, MANAGER, SALES, SUPPORT
     */
    @GetMapping("/search")
    @PreAuthorize("hasAnyRole('ADMIN', 'CRM_MANAGER', 'SALES', 'SUPPORT')")
    @Operation(summary = "Search contacts", description = "Dynamically searches contacts by code, names, email, phone, designation, department, customer name, status, preferred communication.")
    public ResponseEntity<ApiResponse<PageResponse<ContactSummaryResponse>>> searchContacts(
            @RequestParam(required = false) String contactCode,
            @RequestParam(required = false) String firstName,
            @RequestParam(required = false) String lastName,
            @RequestParam(required = false) String email,
            @RequestParam(required = false) String phone,
            @RequestParam(required = false) String designation,
            @RequestParam(required = false) String department,
            @RequestParam(required = false) String customerName,
            @RequestParam(required = false) Long customerId,
            @RequestParam(required = false) ContactStatus status,
            @RequestParam(required = false) PreferredCommunication preferredCommunication,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt") String sort,
            @RequestParam(defaultValue = "desc") String direction) {

        ContactSearchCriteria criteria = ContactSearchCriteria.builder()
                .contactCode(contactCode)
                .firstName(firstName)
                .lastName(lastName)
                .email(email)
                .phone(phone)
                .designation(designation)
                .department(department)
                .customerName(customerName)
                .customerId(customerId)
                .status(status)
                .preferredCommunication(preferredCommunication)
                .build();

        Sort.Direction sortDirection = direction.equalsIgnoreCase(Sort.Direction.ASC.name()) ?
                Sort.Direction.ASC : Sort.Direction.DESC;
        Pageable pageable = PageRequest.of(page, size, Sort.by(sortDirection, resolveSortProperty(sort)));

        PageResponse<ContactSummaryResponse> response = contactService.searchContacts(criteria, pageable);
        return ResponseEntity.ok(ApiResponse.success("Contact search completed successfully", response));
    }

    /**
     * Maps sort aliases to actual entity property names.
     */
    private String resolveSortProperty(String sort) {
        if ("customerName".equalsIgnoreCase(sort) || "companyName".equalsIgnoreCase(sort)) {
            return "customer.companyName";
        }
        return sort;
    }
}
