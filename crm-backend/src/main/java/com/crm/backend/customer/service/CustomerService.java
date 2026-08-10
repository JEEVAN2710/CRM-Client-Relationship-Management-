package com.crm.backend.customer.service;

import com.crm.backend.common.PageResponse;
import com.crm.backend.customer.dto.*;
import com.crm.backend.customer.entity.CustomerStatus;
import org.springframework.data.domain.Pageable;

/**
 * Service interface for Customer management operations.
 */
public interface CustomerService {

    /**
     * Creates a new Customer record with an auto-generated customerCode.
     *
     * @param request payload containing customer details
     * @return newly created Customer response
     */
    CustomerResponse createCustomer(CreateCustomerRequest request);

    /**
     * Updates an existing Customer record by ID.
     *
     * @param id primary key of customer to update
     * @param request payload containing updated details
     * @return updated Customer response
     */
    CustomerResponse updateCustomer(Long id, UpdateCustomerRequest request);

    /**
     * Soft deletes a Customer record by ID.
     *
     * @param id primary key of customer to soft delete
     */
    void deleteCustomer(Long id);

    /**
     * Retrieves a Customer by ID.
     *
     * @param id primary key of customer
     * @return Customer response
     */
    CustomerResponse getCustomer(Long id);

    /**
     * Retrieves a paginated list of all active (non-deleted) customers.
     *
     * @param pageable pagination and sorting parameters
     * @return PageResponse containing customer summaries
     */
    PageResponse<CustomerSummaryResponse> getAllCustomers(Pageable pageable);

    /**
     * Dynamically searches customers based on criteria filters and pagination.
     *
     * @param criteria filter fields
     * @param pageable pagination and sorting parameters
     * @return PageResponse containing matching customer summaries
     */
    PageResponse<CustomerSummaryResponse> searchCustomers(CustomerSearchCriteria criteria, Pageable pageable);

    /**
     * Assigns or reassigns a Customer to a CRM User account owner.
     *
     * @param customerId customer ID
     * @param userId user ID to assign
     * @return updated Customer response
     */
    CustomerResponse assignCustomer(Long customerId, Long userId);

    /**
     * Changes the lifecycle status of a Customer.
     *
     * @param id customer ID
     * @param status new CustomerStatus
     * @return updated Customer response
     */
    CustomerResponse changeStatus(Long id, CustomerStatus status);
}


