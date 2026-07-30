package com.crm.backend.customer.service;

import com.crm.backend.auth.entity.User;
import com.crm.backend.auth.repository.UserRepository;
import com.crm.backend.common.PageResponse;
import com.crm.backend.customer.dto.*;
import com.crm.backend.customer.entity.Customer;
import com.crm.backend.customer.entity.CustomerStatus;
import com.crm.backend.customer.mapper.CustomerMapper;
import com.crm.backend.customer.repository.CustomerRepository;
import com.crm.backend.customer.repository.CustomerSpecification;
import com.crm.backend.activity.dto.RecordActivityRequest;
import com.crm.backend.activity.entity.ActivityType;
import com.crm.backend.activity.entity.EntityType;
import com.crm.backend.activity.entity.Severity;
import com.crm.backend.activity.event.CustomerEvent;
import org.springframework.context.ApplicationEventPublisher;
import com.crm.backend.exception.BadRequestException;
import com.crm.backend.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

/**
 * Service implementation for Customer management operations.
 * Implements business logic, validation rules, soft delete, and code auto-generation.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class CustomerServiceImpl implements CustomerService {

    private final CustomerRepository customerRepository;
    private final UserRepository userRepository;
    private final CustomerMapper customerMapper;
    private final ApplicationEventPublisher eventPublisher;

    @Override
    @Transactional
    public CustomerResponse createCustomer(CreateCustomerRequest request) {
        log.info("Creating new customer with email: {} and company: {}", request.getEmail(), request.getCompanyName());

        String normalizedEmail = request.getEmail().toLowerCase().trim();
        if (customerRepository.existsByEmailAndIsDeletedFalse(normalizedEmail)) {
            throw new BadRequestException("Active customer already exists with email: " + request.getEmail());
        }

        User assignedUser = null;
        if (request.getAssignedUserId() != null) {
            assignedUser = userRepository.findByIdAndIsDeletedFalse(request.getAssignedUserId())
                    .orElseThrow(() -> new ResourceNotFoundException("User", "id", request.getAssignedUserId()));
        }

        String generatedCustomerCode = generateUniqueCustomerCode();

        Customer customer = Customer.builder()
                .customerCode(generatedCustomerCode)
                .companyName(request.getCompanyName().trim())
                .contactPerson(request.getContactPerson().trim())
                .email(normalizedEmail)
                .phone(request.getPhone() != null ? request.getPhone().trim() : null)
                .website(request.getWebsite() != null ? request.getWebsite().trim() : null)
                .industry(request.getIndustry() != null ? request.getIndustry().trim() : null)
                .gstNumber(request.getGstNumber() != null ? request.getGstNumber().trim() : null)
                .billingAddress(request.getBillingAddress() != null ? request.getBillingAddress().trim() : null)
                .shippingAddress(request.getShippingAddress() != null ? request.getShippingAddress().trim() : null)
                .city(request.getCity() != null ? request.getCity().trim() : null)
                .state(request.getState() != null ? request.getState().trim() : null)
                .country(request.getCountry() != null ? request.getCountry().trim() : null)
                .postalCode(request.getPostalCode() != null ? request.getPostalCode().trim() : null)
                .customerType(request.getCustomerType())
                .status(request.getStatus() != null ? request.getStatus() : CustomerStatus.PROSPECT)
                .assignedUser(assignedUser)
                .notes(request.getNotes() != null ? request.getNotes().trim() : null)
                .build();

        Customer savedCustomer = customerRepository.save(customer);
        log.info("Customer created successfully with ID: {} and Code: {}", savedCustomer.getId(), savedCustomer.getCustomerCode());

        eventPublisher.publishEvent(new CustomerEvent(this, RecordActivityRequest.builder()
                .entityType(EntityType.CUSTOMER)
                .entityId(savedCustomer.getId())
                .entityName(savedCustomer.getCompanyName())
                .activityType(ActivityType.CREATE)
                .title("Customer Created")
                .description("Created customer " + savedCustomer.getCompanyName())
                .severity(Severity.SUCCESS)
                .icon("building")
                .build()));

        return customerMapper.toResponse(savedCustomer);
    }

    @Override
    @Transactional
    public CustomerResponse updateCustomer(Long id, UpdateCustomerRequest request) {
        log.info("Updating customer with ID: {}", id);

        Customer customer = customerRepository.findByIdAndIsDeletedFalse(id)
                .orElseThrow(() -> new ResourceNotFoundException("Customer", "id", id));

        customer.setCompanyName(request.getCompanyName().trim());
        customer.setContactPerson(request.getContactPerson().trim());
        customer.setPhone(request.getPhone() != null ? request.getPhone().trim() : null);
        customer.setWebsite(request.getWebsite() != null ? request.getWebsite().trim() : null);
        customer.setIndustry(request.getIndustry() != null ? request.getIndustry().trim() : null);
        customer.setGstNumber(request.getGstNumber() != null ? request.getGstNumber().trim() : null);
        customer.setBillingAddress(request.getBillingAddress() != null ? request.getBillingAddress().trim() : null);
        customer.setShippingAddress(request.getShippingAddress() != null ? request.getShippingAddress().trim() : null);
        customer.setCity(request.getCity() != null ? request.getCity().trim() : null);
        customer.setState(request.getState() != null ? request.getState().trim() : null);
        customer.setCountry(request.getCountry() != null ? request.getCountry().trim() : null);
        customer.setPostalCode(request.getPostalCode() != null ? request.getPostalCode().trim() : null);
        customer.setCustomerType(request.getCustomerType());
        customer.setNotes(request.getNotes() != null ? request.getNotes().trim() : null);

        Customer updatedCustomer = customerRepository.save(customer);
        log.info("Customer updated successfully with ID: {}", updatedCustomer.getId());

        eventPublisher.publishEvent(new CustomerEvent(this, RecordActivityRequest.builder()
                .entityType(EntityType.CUSTOMER)
                .entityId(updatedCustomer.getId())
                .entityName(updatedCustomer.getCompanyName())
                .activityType(ActivityType.UPDATE)
                .title("Customer Updated")
                .description("Updated details for " + updatedCustomer.getCompanyName())
                .severity(Severity.INFO)
                .icon("edit")
                .build()));

        return customerMapper.toResponse(updatedCustomer);
    }

    @Override
    @Transactional
    public void deleteCustomer(Long id) {
        log.info("Hard deleting customer with ID: {}", id);

        Optional<Customer> optionalCustomer = customerRepository.findById(id);
        if (optionalCustomer.isEmpty()) {
            throw new ResourceNotFoundException("Customer", "id", id);
        }

        Customer customer = optionalCustomer.get();
        customerRepository.delete(customer);
        log.info("Customer deleted successfully from database with ID: {}", id);

        eventPublisher.publishEvent(new CustomerEvent(this, RecordActivityRequest.builder()
                .entityType(EntityType.CUSTOMER)
                .entityId(id)
                .entityName(customer.getCompanyName())
                .activityType(ActivityType.DELETE)
                .title("Customer Deleted")
                .description("Deleted customer " + customer.getCompanyName())
                .severity(Severity.WARNING)
                .icon("trash")
                .build()));
    }

    @Override
    @Transactional(readOnly = true)
    public CustomerResponse getCustomer(Long id) {
        log.info("Fetching customer details for ID: {}", id);
        Customer customer = customerRepository.findByIdAndIsDeletedFalse(id)
                .orElseThrow(() -> new ResourceNotFoundException("Customer", "id", id));
        return customerMapper.toResponse(customer);
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<CustomerSummaryResponse> getAllCustomers(Pageable pageable) {
        log.info("Fetching all active customers with pagination");
        Page<Customer> page = customerRepository.findAll(CustomerSpecification.getSearchSpecification(null), pageable);
        List<CustomerSummaryResponse> mappedContent = customerMapper.toSummaryResponseList(page.getContent());
        return PageResponse.from(page, mappedContent);
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<CustomerSummaryResponse> searchCustomers(CustomerSearchCriteria criteria, Pageable pageable) {
        log.info("Searching customers with criteria: {}", criteria);
        Page<Customer> page = customerRepository.findAll(CustomerSpecification.getSearchSpecification(criteria), pageable);
        List<CustomerSummaryResponse> mappedContent = customerMapper.toSummaryResponseList(page.getContent());
        return PageResponse.from(page, mappedContent);
    }

    @Override
    @Transactional
    public CustomerResponse assignCustomer(Long customerId, Long userId) {
        log.info("Assigning customer ID: {} to user ID: {}", customerId, userId);

        Customer customer = customerRepository.findByIdAndIsDeletedFalse(customerId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer", "id", customerId));

        User assignedUser = userRepository.findByIdAndIsDeletedFalse(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));

        customer.setAssignedUser(assignedUser);
        Customer updatedCustomer = customerRepository.save(customer);
        log.info("Customer ID: {} successfully assigned to user ID: {}", customerId, userId);
        return customerMapper.toResponse(updatedCustomer);
    }

    @Override
    @Transactional
    public CustomerResponse changeStatus(Long id, CustomerStatus status) {
        log.info("Changing status of customer ID: {} to: {}", id, status);

        Customer customer = customerRepository.findByIdAndIsDeletedFalse(id)
                .orElseThrow(() -> new ResourceNotFoundException("Customer", "id", id));

        customer.setStatus(status);
        Customer updatedCustomer = customerRepository.save(customer);
        log.info("Status of customer ID: {} changed to: {}", id, status);
        return customerMapper.toResponse(updatedCustomer);
    }

    /**
     * Generates a unique customer code in the format CUST-000001.
     * Finds the maximum existing sequence and increments by 1.
     *
     * @return unique customer code string
     */
    private synchronized String generateUniqueCustomerCode() {
        Long maxSeq = customerRepository.findMaxCustomerCodeSequence();
        long nextSeq = (maxSeq == null) ? 1L : maxSeq + 1L;
        String candidateCode = String.format("CUST-%06d", nextSeq);

        while (customerRepository.existsByCustomerCode(candidateCode)) {
            nextSeq++;
            candidateCode = String.format("CUST-%06d", nextSeq);
        }
        return candidateCode;
    }
}
