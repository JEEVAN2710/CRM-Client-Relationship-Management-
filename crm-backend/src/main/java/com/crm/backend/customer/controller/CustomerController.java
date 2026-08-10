package com.crm.backend.customer.controller;

import com.crm.backend.common.ApiResponse;
import com.crm.backend.common.PageResponse;
import com.crm.backend.customer.dto.*;
import com.crm.backend.customer.entity.CustomerStatus;
import com.crm.backend.customer.entity.CustomerType;
import com.crm.backend.customer.service.CustomerService;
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
 * Controller exposing RESTful APIs for Customer Management.
 * Governed by Role-Based Access Control (RBAC):
 * - ADMIN: Full access to all endpoints.
 * - MANAGER: Create, Update, View, Assign.
 * - SALES: View, Update.
 * - SUPPORT: View Only.
 */
@RestController
@RequestMapping("/api/customers")
@RequiredArgsConstructor
@Tag(name = "Customer Management", description = "Endpoints for managing enterprise customers, search, assignment, and status updates")
public class CustomerController {

    private final CustomerService customerService;

    /**
     * Creates a new customer record.
     * Accessible by: ADMIN, MANAGER
     *
     * @param request payload with customer details
     * @return ResponseEntity with HTTP 201 Created and customer details
     */
    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'CRM_MANAGER')")
    @Operation(summary = "Create customer", description = "Creates a new customer record with auto-generated code (Admin and Manager only).")
    public ResponseEntity<ApiResponse<CustomerResponse>> createCustomer(@Valid @RequestBody CreateCustomerRequest request) {
        CustomerResponse response = customerService.createCustomer(request);
        return new ResponseEntity<>(
                ApiResponse.success("Customer created successfully", response),
                HttpStatus.CREATED
        );
    }

    /**
     * Retrieves customer details by ID.
     * Accessible by: ADMIN, MANAGER, SALES, SUPPORT
     *
     * @param id primary key of customer
     * @return ResponseEntity with customer details
     */
    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'CRM_MANAGER', 'SALES', 'SUPPORT')")
    @Operation(summary = "Get customer by ID", description = "Fetches complete customer details by ID.")
    public ResponseEntity<ApiResponse<CustomerResponse>> getCustomerById(@PathVariable Long id) {
        CustomerResponse response = customerService.getCustomer(id);
        return ResponseEntity.ok(ApiResponse.success("Customer retrieved successfully", response));
    }

    /**
     * Retrieves a paginated list of all active customers.
     * Accessible by: ADMIN, MANAGER, SALES, SUPPORT
     *
     * @param page zero-based page index (default 0)
     * @param size page size (default 10)
     * @param sort sort field (default createdAt)
     * @param direction sort direction asc or desc (default desc)
     * @return ResponseEntity with paginated customer summaries
     */
    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'CRM_MANAGER', 'SALES', 'SUPPORT')")
    @Operation(summary = "Get all customers", description = "Retrieves paginated list of active customers.")
    public ResponseEntity<ApiResponse<PageResponse<CustomerSummaryResponse>>> getAllCustomers(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt") String sort,
            @RequestParam(defaultValue = "desc") String direction) {

        Sort.Direction sortDirection = direction.equalsIgnoreCase(Sort.Direction.ASC.name()) ?
                Sort.Direction.ASC : Sort.Direction.DESC;
        Pageable pageable = PageRequest.of(page, size, Sort.by(sortDirection, sort));

        PageResponse<CustomerSummaryResponse> response = customerService.getAllCustomers(pageable);
        return ResponseEntity.ok(ApiResponse.success("Customers retrieved successfully", response));
    }

    /**
     * Updates an existing customer record.
     * Accessible by: ADMIN, MANAGER, SALES
     *
     * @param id customer ID to update
     * @param request update payload
     * @return ResponseEntity with updated customer details
     */
    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'CRM_MANAGER', 'SALES')")
    @Operation(summary = "Update customer", description = "Updates an existing customer record by ID (Admin, Manager, Sales).")
    public ResponseEntity<ApiResponse<CustomerResponse>> updateCustomer(
            @PathVariable Long id,
            @Valid @RequestBody UpdateCustomerRequest request) {

        CustomerResponse response = customerService.updateCustomer(id, request);
        return ResponseEntity.ok(ApiResponse.success("Customer updated successfully", response));
    }

    /**
     * Soft deletes a customer record by ID.
     * Accessible by: ADMIN
     *
     * @param id customer ID to soft delete
     * @return ResponseEntity with empty body and success message
     */
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Soft delete customer", description = "Soft deletes a customer record by ID (Admin only).")
    public ResponseEntity<ApiResponse<Void>> deleteCustomer(@PathVariable Long id) {
        customerService.deleteCustomer(id);
        return ResponseEntity.ok(ApiResponse.success("Customer deleted successfully", null));
    }

    /**
     * Assigns a customer to a CRM user owner.
     * Accessible by: ADMIN, MANAGER
     *
     * @param id customer ID
     * @param userId user ID to assign
     * @return ResponseEntity with updated customer details
     */
    @PatchMapping("/{id}/assign/{userId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'CRM_MANAGER')")
    @Operation(summary = "Assign customer", description = "Assigns or reassigns a customer to an account owner (Admin and Manager only).")
    public ResponseEntity<ApiResponse<CustomerResponse>> assignCustomer(
            @PathVariable Long id,
            @PathVariable Long userId) {

        CustomerResponse response = customerService.assignCustomer(id, userId);
        return ResponseEntity.ok(ApiResponse.success("Customer assigned successfully", response));
    }

    /**
     * Updates the status of a customer.
     * Accessible by: ADMIN, MANAGER
     *
     * @param id customer ID
     * @param request payload containing new status
     * @return ResponseEntity with updated customer details
     */
    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('ADMIN', 'CRM_MANAGER')")
    @Operation(summary = "Change customer status", description = "Updates customer lifecycle status (Admin and Manager only).")
    public ResponseEntity<ApiResponse<CustomerResponse>> changeStatus(
            @PathVariable Long id,
            @Valid @RequestBody ChangeCustomerStatusRequest request) {

        CustomerResponse response = customerService.changeStatus(id, request.getStatus());
        return ResponseEntity.ok(ApiResponse.success("Customer status updated successfully", response));
    }

    /**
     * Dynamically searches customers based on filter parameters and pagination.
     * Accessible by: ADMIN, MANAGER, SALES, SUPPORT
     *
     * @param companyName partial company name match
     * @param customerCode exact customer code match
     * @param contactPerson partial contact person match
     * @param email partial email match
     * @param phone partial phone match
     * @param industry partial industry match
     * @param assignedUserId filter by assigned user ID
     * @param status filter by customer status
     * @param customerType filter by customer type
     * @param country filter by country
     * @param page zero-based page index (default 0)
     * @param size page size (default 10)
     * @param sort sort field (default createdAt)
     * @param direction sort direction asc or desc (default desc)
     * @return ResponseEntity with paginated customer search results
     */
    @GetMapping("/search")
    @PreAuthorize("hasAnyRole('ADMIN', 'CRM_MANAGER', 'SALES', 'SUPPORT')")
    @Operation(summary = "Search customers", description = "Dynamically searches customers with filtering and pagination.")
    public ResponseEntity<ApiResponse<PageResponse<CustomerSummaryResponse>>> searchCustomers(
            @RequestParam(required = false) String companyName,
            @RequestParam(required = false) String customerCode,
            @RequestParam(required = false) String contactPerson,
            @RequestParam(required = false) String email,
            @RequestParam(required = false) String phone,
            @RequestParam(required = false) String industry,
            @RequestParam(required = false) Long assignedUserId,
            @RequestParam(required = false) CustomerStatus status,
            @RequestParam(required = false) CustomerType customerType,
            @RequestParam(required = false) String country,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt") String sort,
            @RequestParam(defaultValue = "desc") String direction) {

        CustomerSearchCriteria criteria = CustomerSearchCriteria.builder()
                .companyName(companyName)
                .customerCode(customerCode)
                .contactPerson(contactPerson)
                .email(email)
                .phone(phone)
                .industry(industry)
                .assignedUserId(assignedUserId)
                .status(status)
                .customerType(customerType)
                .country(country)
                .build();

        Sort.Direction sortDirection = direction.equalsIgnoreCase(Sort.Direction.ASC.name()) ?
                Sort.Direction.ASC : Sort.Direction.DESC;
        Pageable pageable = PageRequest.of(page, size, Sort.by(sortDirection, sort));

        PageResponse<CustomerSummaryResponse> response = customerService.searchCustomers(criteria, pageable);
        return ResponseEntity.ok(ApiResponse.success("Customer search completed successfully", response));
    }
}
