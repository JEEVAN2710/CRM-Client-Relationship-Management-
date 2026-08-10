package com.crm.backend.lead.repository;

import com.crm.backend.lead.entity.Lead;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface LeadRepository extends JpaRepository<Lead, Long>, JpaSpecificationExecutor<Lead> {
    
    Optional<Lead> findByEmailAndIsDeletedFalse(String email);
    
    Optional<Lead> findByIdAndIsDeletedFalse(Long id);
    
    boolean existsByLeadCode(String leadCode);
}


