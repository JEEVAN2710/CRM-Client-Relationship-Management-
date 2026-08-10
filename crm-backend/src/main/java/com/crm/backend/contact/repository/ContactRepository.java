package com.crm.backend.contact.repository;

import com.crm.backend.contact.entity.Contact;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

/**
 * Spring Data JPA Repository for {@link Contact} entities.
 */
@Repository
public interface ContactRepository extends JpaRepository<Contact, Long>, JpaSpecificationExecutor<Contact> {

    /**
     * Finds an active (non-deleted) contact by ID.
     */
    Optional<Contact> findByIdAndIsDeletedFalse(Long id);

    /**
     * Finds active contacts belonging to a customer with pagination.
     */
    Page<Contact> findByCustomerIdAndIsDeletedFalse(Long customerId, Pageable pageable);

    /**
     * Checks if a contact code already exists in the database.
     */
    boolean existsByContactCode(String contactCode);

    /**
     * Retrieves the maximum numeric sequence number of existing contact codes.
     */
    @Query("SELECT MAX(CAST(SUBSTRING(c.contactCode, 6) AS long)) FROM Contact c WHERE c.contactCode LIKE 'CONT-%'")
    Long findMaxContactCodeSequence();

    /**
     * Resets primary contact flag for all active contacts of a customer.
     * Enforces business rule: only one primary contact per customer.
     *
     * @param customerId customer ID
     */
    @Modifying
    @Query("UPDATE Contact c SET c.isPrimary = false WHERE c.customer.id = :customerId AND c.isDeleted = false")
    void clearPrimaryContactFlagForCustomer(@Param("customerId") Long customerId);
}


