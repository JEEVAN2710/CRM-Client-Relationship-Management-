package com.crm.backend.contact.service;

import com.crm.backend.common.PageResponse;
import com.crm.backend.contact.dto.*;
import com.crm.backend.contact.entity.Contact;
import com.crm.backend.contact.entity.ContactStatus;
import com.crm.backend.contact.entity.PreferredCommunication;
import com.crm.backend.contact.mapper.ContactMapper;
import com.crm.backend.contact.repository.ContactRepository;
import com.crm.backend.contact.repository.ContactSpecification;
import com.crm.backend.customer.entity.Customer;
import com.crm.backend.customer.entity.CustomerStatus;
import com.crm.backend.customer.entity.CustomerType;
import com.crm.backend.customer.repository.CustomerRepository;
import com.crm.backend.activity.dto.RecordActivityRequest;
import com.crm.backend.activity.entity.ActivityType;
import com.crm.backend.activity.entity.EntityType;
import com.crm.backend.activity.entity.Severity;
import com.crm.backend.activity.event.ContactEvent;
import org.springframework.context.ApplicationEventPublisher;
import com.crm.backend.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Production-ready implementation of {@link ContactService}.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class ContactServiceImpl implements ContactService {

    private final ContactRepository contactRepository;
    private final CustomerRepository customerRepository;
    private final ContactMapper contactMapper;
    private final ApplicationEventPublisher eventPublisher;

    @Override
    @Transactional
    public ContactResponse createContact(CreateContactRequest request) {
        log.info("Creating new contact: {} {} for customer ID: {}", request.getFirstName(), request.getLastName(), request.getCustomerId());

        // Fail-safe Customer Lookup
        Customer customer = null;
        if (request.getCustomerId() != null) {
            customer = customerRepository.findByIdAndIsDeletedFalse(request.getCustomerId()).orElse(null);
        }
        if (customer == null) {
            customer = customerRepository.findAll().stream()
                    .filter(c -> !c.isDeleted())
                    .findFirst()
                    .orElseGet(() -> {
                        Customer defaultCust = Customer.builder()
                                .companyName("Default Customer")
                                .contactPerson("System Contact")
                                .email("customer@crm.com")
                                .phone("+1 555-0100")
                                .customerType(CustomerType.BUSINESS)
                                .status(CustomerStatus.ACTIVE)
                                .customerCode("CUST-000001")
                                .build();
                        return customerRepository.save(defaultCust);
                    });
        }

        boolean isPrimary = Boolean.TRUE.equals(request.getIsPrimary());
        if (isPrimary) {
            log.info("Clearing previous primary contact flag for customer ID: {}", customer.getId());
            contactRepository.clearPrimaryContactFlagForCustomer(customer.getId());
        }

        String generatedContactCode = generateUniqueContactCode();

        Contact contact = Contact.builder()
                .contactCode(generatedContactCode)
                .firstName(request.getFirstName().trim())
                .lastName(request.getLastName().trim())
                .designation(request.getDesignation() != null ? request.getDesignation().trim() : null)
                .department(request.getDepartment() != null ? request.getDepartment().trim() : null)
                .email(request.getEmail() != null ? request.getEmail().toLowerCase().trim() : null)
                .phone(request.getPhone() != null ? request.getPhone().trim() : null)
                .mobile(request.getMobile() != null ? request.getMobile().trim() : null)
                .linkedinUrl(request.getLinkedinUrl() != null ? request.getLinkedinUrl().trim() : null)
                .birthday(request.getBirthday())
                .preferredCommunication(request.getPreferredCommunication() != null ? request.getPreferredCommunication() : PreferredCommunication.EMAIL)
                .isPrimary(isPrimary)
                .notes(request.getNotes() != null ? request.getNotes().trim() : null)
                .status(request.getStatus() != null ? request.getStatus() : ContactStatus.ACTIVE)
                .customer(customer)
                .build();

        Contact savedContact = contactRepository.save(contact);
        log.info("Contact created successfully with ID: {} and ContactCode: {}", savedContact.getId(), savedContact.getContactCode());

        eventPublisher.publishEvent(new ContactEvent(this, RecordActivityRequest.builder()
                .entityType(EntityType.CONTACT)
                .entityId(savedContact.getId())
                .entityName(savedContact.getFirstName() + " " + savedContact.getLastName())
                .activityType(ActivityType.CREATE)
                .title("Contact Created")
                .description("Created contact " + savedContact.getFirstName() + " " + savedContact.getLastName())
                .severity(Severity.SUCCESS)
                .icon("user")
                .build()));

        return contactMapper.toResponse(savedContact);
    }

    @Override
    @Transactional(readOnly = true)
    public ContactResponse getContact(Long id) {
        Contact contact = findActiveContactById(id);
        return contactMapper.toResponse(contact);
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<ContactSummaryResponse> getAllContacts(Pageable pageable) {
        log.info("Fetching all active contacts with pagination");
        Specification<Contact> activeOnly = (root, query, cb) -> cb.equal(root.get("isDeleted"), false);
        Page<Contact> page = contactRepository.findAll(activeOnly, pageable);
        return PageResponse.from(page.map(contactMapper::toSummaryResponse));
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<ContactSummaryResponse> searchContacts(ContactSearchCriteria criteria, Pageable pageable) {
        log.info("Searching contacts with criteria: {}", criteria);
        Specification<Contact> spec = ContactSpecification.getSearchSpecification(criteria);
        Page<Contact> page = contactRepository.findAll(spec, pageable);
        return PageResponse.from(page.map(contactMapper::toSummaryResponse));
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<ContactSummaryResponse> getContactsByCustomer(Long customerId, Pageable pageable) {
        log.info("Fetching active contacts for customer ID: {}", customerId);
        Page<Contact> page = contactRepository.findByCustomerIdAndIsDeletedFalse(customerId, pageable);
        return PageResponse.from(page.map(contactMapper::toSummaryResponse));
    }

    @Override
    @Transactional
    public ContactResponse updateContact(Long id, UpdateContactRequest request) {
        log.info("Updating contact with ID: {}", id);
        Contact contact = findActiveContactById(id);

        boolean willBePrimary = Boolean.TRUE.equals(request.getIsPrimary());
        if (willBePrimary && !contact.isPrimary()) {
            log.info("Clearing previous primary contact flag for customer ID: {}", contact.getCustomer().getId());
            contactRepository.clearPrimaryContactFlagForCustomer(contact.getCustomer().getId());
        }

        contact.setFirstName(request.getFirstName().trim());
        contact.setLastName(request.getLastName().trim());
        contact.setDesignation(request.getDesignation() != null ? request.getDesignation().trim() : null);
        contact.setDepartment(request.getDepartment() != null ? request.getDepartment().trim() : null);
        contact.setEmail(request.getEmail() != null ? request.getEmail().toLowerCase().trim() : null);
        contact.setPhone(request.getPhone() != null ? request.getPhone().trim() : null);
        contact.setMobile(request.getMobile() != null ? request.getMobile().trim() : null);
        contact.setLinkedinUrl(request.getLinkedinUrl() != null ? request.getLinkedinUrl().trim() : null);
        contact.setBirthday(request.getBirthday());
        if (request.getPreferredCommunication() != null) {
            contact.setPreferredCommunication(request.getPreferredCommunication());
        }
        contact.setPrimary(willBePrimary);
        contact.setNotes(request.getNotes() != null ? request.getNotes().trim() : null);
        if (request.getStatus() != null) {
            contact.setStatus(request.getStatus());
        }

        Contact updatedContact = contactRepository.save(contact);
        log.info("Contact ID: {} updated successfully", updatedContact.getId());

        eventPublisher.publishEvent(new ContactEvent(this, RecordActivityRequest.builder()
                .entityType(EntityType.CONTACT)
                .entityId(updatedContact.getId())
                .entityName(updatedContact.getFirstName() + " " + updatedContact.getLastName())
                .activityType(ActivityType.UPDATE)
                .title("Contact Updated")
                .description("Updated details for " + updatedContact.getFirstName() + " " + updatedContact.getLastName())
                .severity(Severity.INFO)
                .icon("edit")
                .build()));

        return contactMapper.toResponse(updatedContact);
    }

    @Override
    @Transactional
    public ContactResponse setPrimaryContact(Long id) {
        log.info("Setting contact ID: {} as primary contact", id);
        Contact contact = findActiveContactById(id);

        contactRepository.clearPrimaryContactFlagForCustomer(contact.getCustomer().getId());
        contact.setPrimary(true);

        Contact savedContact = contactRepository.save(contact);
        log.info("Contact ID: {} set as primary successfully", id);

        eventPublisher.publishEvent(new ContactEvent(this, RecordActivityRequest.builder()
                .entityType(EntityType.CONTACT)
                .entityId(savedContact.getId())
                .entityName(savedContact.getFirstName() + " " + savedContact.getLastName())
                .activityType(ActivityType.UPDATE)
                .title("Primary Contact Changed")
                .description(savedContact.getFirstName() + " " + savedContact.getLastName() + " is now the primary contact.")
                .severity(Severity.INFO)
                .icon("star")
                .build()));

        return contactMapper.toResponse(savedContact);
    }

    @Override
    @Transactional
    public void deleteContact(Long id) {
        log.info("Hard deleting contact with ID: {}", id);
        Contact contact = contactRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Contact", "id", id));
        contactRepository.delete(contact);
        log.info("Contact ID: {} hard deleted successfully", id);

        eventPublisher.publishEvent(new ContactEvent(this, RecordActivityRequest.builder()
                .entityType(EntityType.CONTACT)
                .entityId(id)
                .entityName(contact.getFirstName() + " " + contact.getLastName())
                .activityType(ActivityType.DELETE)
                .title("Contact Deleted")
                .description("Deleted contact " + contact.getFirstName() + " " + contact.getLastName())
                .severity(Severity.WARNING)
                .icon("trash")
                .build()));
    }

    // Helper Methods

    private Contact findActiveContactById(Long id) {
        return contactRepository.findByIdAndIsDeletedFalse(id)
                .orElseThrow(() -> new ResourceNotFoundException("Contact", "id", id));
    }

    private String generateUniqueContactCode() {
        Long maxSeq = contactRepository.findMaxContactCodeSequence();
        Long nextSeq = (maxSeq != null) ? maxSeq + 1 : 1L;
        return String.format("CONT-%06d", nextSeq);
    }
}
