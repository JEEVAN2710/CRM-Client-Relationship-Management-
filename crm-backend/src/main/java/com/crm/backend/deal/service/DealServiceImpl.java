package com.crm.backend.deal.service;

import com.crm.backend.auth.entity.Role;
import com.crm.backend.auth.entity.User;
import com.crm.backend.auth.repository.UserRepository;
import com.crm.backend.common.PageResponse;
import com.crm.backend.contact.repository.ContactRepository;
import com.crm.backend.customer.repository.CustomerRepository;
import com.crm.backend.deal.dto.*;
import com.crm.backend.deal.entity.Deal;
import com.crm.backend.deal.entity.DealStage;
import com.crm.backend.deal.entity.DealStatus;
import com.crm.backend.deal.mapper.DealMapper;
import com.crm.backend.deal.repository.DealRepository;
import com.crm.backend.deal.repository.DealSpecification;
import org.springframework.security.access.AccessDeniedException;
import com.crm.backend.exception.ResourceNotFoundException;
import com.crm.backend.activity.dto.RecordActivityRequest;
import com.crm.backend.activity.entity.ActivityType;
import com.crm.backend.activity.entity.EntityType;
import com.crm.backend.activity.entity.Severity;
import com.crm.backend.activity.event.DealEvent;
import com.crm.backend.common.service.BusinessCodeGeneratorService;
import org.springframework.context.ApplicationEventPublisher;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class DealServiceImpl implements DealService {

    private final DealRepository dealRepository;
    private final CustomerRepository customerRepository;
    private final ContactRepository contactRepository;
    private final UserRepository userRepository;
    private final DealMapper dealMapper;
    private final ApplicationEventPublisher eventPublisher;
    private final BusinessCodeGeneratorService businessCodeGeneratorService;

    private User getCurrentAuthenticatedUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Authenticated user not found"));
    }

    private void enforceSalesAccess(Deal deal, User currentUser) {
        if (currentUser.getRole() == Role.SALES || currentUser.getRole() == Role.SUPPORT) {
            if (deal.getAssignedTo() == null || !deal.getAssignedTo().getId().equals(currentUser.getId())) {
                throw new AccessDeniedException("Sales and Support representatives can only view or modify deals assigned to them.");
            }
        }
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<DealSummaryResponse> getDeals(String query, DealStage stage, DealStatus status, Long assignedTo, Long customerId, int page, int size, String sortBy, String direction) {
        User currentUser = getCurrentAuthenticatedUser();
        
        // HR roles do not manage CRM deals — return empty page
        if (currentUser.getRole() == Role.HR_MANAGER || currentUser.getRole() == Role.HR_EXECUTIVE) {
            return PageResponse.<DealSummaryResponse>builder()
                    .content(new java.util.ArrayList<>())
                    .pageNumber(0)
                    .pageSize(size)
                    .totalElements(0)
                    .totalPages(0)
                    .isLast(true)
                    .build();
        }

        // Enforce Sales/Support user sees only their own deals
        Long effectiveAssignedTo = assignedTo;
        if (currentUser.getRole() == Role.SALES || currentUser.getRole() == Role.SUPPORT) {
            effectiveAssignedTo = currentUser.getId();
        }

        Sort sort = direction.equalsIgnoreCase(Sort.Direction.ASC.name()) ? Sort.by(sortBy).ascending()
                : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);

        Specification<Deal> spec = DealSpecification.withFilters(query, stage, status, effectiveAssignedTo, customerId);

        Page<Deal> dealPage = dealRepository.findAll(spec, pageable);

        List<DealSummaryResponse> content = dealMapper.toSummaryResponseList(dealPage.getContent());

        return PageResponse.<DealSummaryResponse>builder()
                .content(content)
                .pageNumber(dealPage.getNumber())
                .pageSize(dealPage.getSize())
                .totalElements(dealPage.getTotalElements())
                .totalPages(dealPage.getTotalPages())
                .isLast(dealPage.isLast())
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public DealResponse getDealById(Long id) {
        Deal deal = dealRepository.findByIdAndIsDeletedFalse(id)
                .orElseThrow(() -> new ResourceNotFoundException("Deal not found with id: " + id));
                
        enforceSalesAccess(deal, getCurrentAuthenticatedUser());
        
        return dealMapper.toResponse(deal);
    }

    @Override
    @Transactional
    public DealResponse createDeal(CreateDealRequest request) {
        Deal deal = new Deal();
        deal.setDealCode(businessCodeGeneratorService.generateTempCode());
        deal.setTitle(request.getTitle());
        deal.setDescription(request.getDescription());
        
        deal.setCustomer(customerRepository.findByIdAndIsDeletedFalse(request.getCustomerId())
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found")));
                
        if (request.getContactId() != null) {
            deal.setContact(contactRepository.findByIdAndIsDeletedFalse(request.getContactId())
                    .orElseThrow(() -> new ResourceNotFoundException("Contact not found")));
        }

        deal.setValue(request.getValue());
        deal.setProbability(request.getProbability());
        deal.setCloseDate(request.getCloseDate());

        User currentUser = getCurrentAuthenticatedUser();
        
        // Sales users can only assign deals to themselves
        if (currentUser.getRole() == Role.SALES) {
            deal.setAssignedTo(currentUser);
        } else if (request.getAssignedToId() != null) {
            deal.setAssignedTo(userRepository.findByIdAndIsDeletedFalse(request.getAssignedToId())
                    .orElse(null));
        }

        // Auto-sets expectedRevenue via @PrePersist
        Deal savedDeal = dealRepository.saveAndFlush(deal);
        businessCodeGeneratorService.assignDealCode(savedDeal);
        log.info("Created new Deal: {}", savedDeal.getDealCode());

        eventPublisher.publishEvent(new DealEvent(this, RecordActivityRequest.builder()
                .entityType(EntityType.DEAL)
                .entityId(savedDeal.getId())
                .entityName(savedDeal.getTitle())
                .activityType(ActivityType.CREATE)
                .title("Deal Created")
                .description("New deal created: " + savedDeal.getTitle())
                .severity(Severity.SUCCESS)
                .icon("briefcase")
                .build()));

        return dealMapper.toResponse(savedDeal);
    }

    @Override
    @Transactional
    public DealResponse updateDeal(Long id, UpdateDealRequest request) {
        Deal deal = dealRepository.findByIdAndIsDeletedFalse(id)
                .orElseThrow(() -> new ResourceNotFoundException("Deal not found with id: " + id));
                
        User currentUser = getCurrentAuthenticatedUser();
        enforceSalesAccess(deal, currentUser);
        
        if (deal.getStatus() == DealStatus.CLOSED && currentUser.getRole() != Role.ADMIN && currentUser.getRole() != Role.CRM_MANAGER) {
            throw new AccessDeniedException("Only Admin / Manager can reopen a closed deal.");
        }

        deal.setTitle(request.getTitle());
        deal.setDescription(request.getDescription());

        if (!deal.getCustomer().getId().equals(request.getCustomerId())) {
            deal.setCustomer(customerRepository.findByIdAndIsDeletedFalse(request.getCustomerId())
                    .orElseThrow(() -> new ResourceNotFoundException("Customer not found")));
        }

        if (request.getContactId() != null) {
            if (deal.getContact() == null || !deal.getContact().getId().equals(request.getContactId())) {
                deal.setContact(contactRepository.findByIdAndIsDeletedFalse(request.getContactId())
                        .orElseThrow(() -> new ResourceNotFoundException("Contact not found")));
            }
        } else {
            deal.setContact(null);
        }

        deal.setValue(request.getValue());
        deal.setProbability(request.getProbability());
        deal.setCloseDate(request.getCloseDate());

        if (request.getLossReason() != null) {
            deal.setLossReason(request.getLossReason());
        }

        if (currentUser.getRole() != Role.SALES && currentUser.getRole() != Role.SUPPORT && request.getAssignedToId() != null) {
            if (deal.getAssignedTo() == null || !deal.getAssignedTo().getId().equals(request.getAssignedToId())) {
                deal.setAssignedTo(userRepository.findByIdAndIsDeletedFalse(request.getAssignedToId())
                        .orElse(null));
            }
        }

        // Check if previously won/lost and recalculating probability
        if (deal.getStage() == DealStage.CLOSED_WON || deal.getStage() == DealStage.CLOSED_LOST) {
             // If they update a closed deal, keep it closed unless they change the stage separately
        }

        Deal savedDeal = dealRepository.save(deal);
        
        eventPublisher.publishEvent(new DealEvent(this, RecordActivityRequest.builder()
                .entityType(EntityType.DEAL)
                .entityId(savedDeal.getId())
                .entityName(savedDeal.getTitle())
                .activityType(ActivityType.UPDATE)
                .title("Deal Updated")
                .description("Deal details updated.")
                .severity(Severity.INFO)
                .icon("edit")
                .build()));
                
        return dealMapper.toResponse(savedDeal);
    }

    @Override
    @Transactional
    public void deleteDeal(Long id) {
        Deal deal = dealRepository.findByIdAndIsDeletedFalse(id)
                .orElseThrow(() -> new ResourceNotFoundException("Deal not found with id: " + id));
                
        enforceSalesAccess(deal, getCurrentAuthenticatedUser());

        deal.setDeleted(true);
        dealRepository.save(deal);
        log.info("Soft deleted Deal ID: {}", id);
    }

    @Override
    @Transactional
    public DealResponse updateStage(Long id, UpdateDealStageRequest request) {
        Deal deal = dealRepository.findByIdAndIsDeletedFalse(id)
                .orElseThrow(() -> new ResourceNotFoundException("Deal not found with id: " + id));
                
        User currentUser = getCurrentAuthenticatedUser();
        enforceSalesAccess(deal, currentUser);
        
        if (deal.getStatus() == DealStatus.CLOSED && currentUser.getRole() != Role.ADMIN && currentUser.getRole() != Role.CRM_MANAGER) {
            throw new AccessDeniedException("Only Admin / Manager can reopen a closed deal.");
        }
        
        deal.setStage(request.getStage());
        
        if (request.getStage() == DealStage.CLOSED_WON) {
            deal.setStatus(DealStatus.CLOSED);
            deal.setActualCloseDate(LocalDate.now());
            deal.setProbability(100);
            deal.setLossReason(null);
        } else if (request.getStage() == DealStage.CLOSED_LOST) {
            if (request.getLossReason() == null || request.getLossReason().trim().isEmpty()) {
                throw new IllegalArgumentException("Loss Reason is mandatory when closing a deal as lost.");
            }
            deal.setStatus(DealStatus.CLOSED);
            deal.setActualCloseDate(LocalDate.now());
            deal.setProbability(0);
            deal.setLossReason(request.getLossReason());
        } else {
            deal.setStatus(DealStatus.ACTIVE);
            deal.setActualCloseDate(null);
            deal.setLossReason(null);
            
            if (request.getStage() == DealStage.PROSPECTING) deal.setProbability(10);
            else if (request.getStage() == DealStage.PROPOSAL) deal.setProbability(50);
            else if (request.getStage() == DealStage.NEGOTIATION) deal.setProbability(80);
        }

        Deal savedDeal = dealRepository.save(deal);
        
        String title = "Stage Changed";
        Severity severity = Severity.INFO;
        String icon = "arrow-right-circle";
        
        if (request.getStage() == DealStage.CLOSED_WON) {
            title = "Deal Won";
            severity = Severity.SUCCESS;
            icon = "check-circle";
        } else if (request.getStage() == DealStage.CLOSED_LOST) {
            title = "Deal Lost";
            severity = Severity.WARNING;
            icon = "x-circle";
        }
        
        eventPublisher.publishEvent(new DealEvent(this, RecordActivityRequest.builder()
                .entityType(EntityType.DEAL)
                .entityId(savedDeal.getId())
                .entityName(savedDeal.getTitle())
                .activityType(ActivityType.STAGE_CHANGE)
                .title(title)
                .description("Deal stage moved to " + request.getStage())
                .severity(severity)
                .icon(icon)
                .build()));
                
        return dealMapper.toResponse(savedDeal);
    }
}



