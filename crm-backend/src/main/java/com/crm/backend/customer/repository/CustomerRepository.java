package com.crm.backend.customer.repository;

import com.crm.backend.customer.entity.Customer;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

/**
 * Spring Data JPA repository for {@link Customer} entities.
 * Extends {@link JpaSpecificationExecutor} to support dynamic search queries
 * via {@link CustomerSpecification}.
 */
@Repository
public interface CustomerRepository extends JpaRepository<Customer, Long>, JpaSpecificationExecutor<Customer> {

    /**
     * Finds an active (non-deleted) customer by ID.
     *
     * @param id the customer primary key
     * @return Optional containing the customer if found and not deleted
     */
    Optional<Customer> findByIdAndIsDeletedFalse(Long id);

    /**
     * Checks whether a customer with the given email already exists (active records only).
     *
     * @param email the email address to check
     * @return true if an active customer with this email exists
     */
    boolean existsByEmailAndIsDeletedFalse(String email);

    /**
     * Checks whether a customer code is already taken (any record, including deleted, to prevent reuse).
     *
     * @param customerCode the customer code to check
     * @return true if the code already exists
     */
    boolean existsByCustomerCode(String customerCode);

    /**
     * Retrieves the highest numeric suffix currently used in any customer code.
     * Used by the code generation logic to determine the next sequential number.
     *
     * @return the maximum suffix number found, or null if no customers exist
     */
    @Query("SELECT MAX(CAST(SUBSTRING(c.customerCode, 6) AS long)) FROM Customer c WHERE c.customerCode LIKE 'CUST-%'")
    Long findMaxCustomerCodeSequence();

    /**
     * Finds an active customer by email address (case-insensitive).
     *
     * @param email the email address
     * @return Optional containing the matching customer
     */
    Optional<Customer> findByEmailIgnoreCaseAndIsDeletedFalse(String email);
}


