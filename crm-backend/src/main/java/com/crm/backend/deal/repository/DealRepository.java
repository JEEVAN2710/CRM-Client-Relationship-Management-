package com.crm.backend.deal.repository;

import com.crm.backend.deal.entity.Deal;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface DealRepository extends JpaRepository<Deal, Long>, JpaSpecificationExecutor<Deal> {
    
    Optional<Deal> findByIdAndIsDeletedFalse(Long id);
    
    boolean existsByDealCode(String dealCode);
}


