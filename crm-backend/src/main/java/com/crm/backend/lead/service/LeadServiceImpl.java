package com.crm.backend.lead.service;

import com.crm.backend.auth.entity.Role;
import com.crm.backend.auth.entity.User;
import com.crm.backend.auth.repository.UserRepository;
import com.crm.backend.common.PageResponse;
import com.crm.backend.common.service.BusinessCodeGeneratorService;
import com.crm.backend.contact.entity.Contact;
import com.crm.backend.contact.repository.ContactRepository;
import com.crm.backend.customer.entity.Customer;
import com.crm.backend.customer.repository.CustomerRepository;
import com.crm.backend.exception.BadRequestException;
import com.crm.backend.exception.ResourceNotFoundException;
import com.crm.backend.activity.dto.RecordActivityRequest;
import com.crm.backend.activity.entity.ActivityType;
import com.crm.backend.activity.entity.EntityType;
import com.crm.backend.activity.entity.Severity;
import com.crm.backend.activity.event.LeadEvent;
import org.springframework.context.ApplicationEventPublisher;
import com.crm.backend.lead.dto.*;
import com.crm.backend.lead.entity.Lead;
import com.crm.backend.lead.entity.LeadStatus;
import com.crm.backend.lead.mapper.LeadMapper;
import com.crm.backend.lead.repository.LeadRepository;
import com.crm.backend.deal.entity.Deal;
import com.crm.backend.deal.entity.DealStage;
import com.crm.backend.deal.entity.DealStatus;
import com.crm.backend.deal.repository.DealRepository;
import com.crm.backend.task.entity.Task;
import com.crm.backend.task.entity.TaskPriority;
import com.crm.backend.task.entity.TaskStatus;
import com.crm.backend.task.entity.TaskType;
import com.crm.backend.task.repository.TaskRepository;
import jakarta.persistence.criteria.Predicate;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class LeadServiceImpl implements LeadService {

    private final LeadRepository leadRepository;
    private final LeadMapper leadMapper;
    private final UserRepository userRepository;
    private final CustomerRepository customerRepository;
    private final ContactRepository contactRepository;
    private final TaskRepository taskRepository;
    private final DealRepository dealRepository;
    private final ApplicationEventPublisher eventPublisher;
    private final BusinessCodeGeneratorService businessCodeGeneratorService;

    private User getCurrentAuthenticatedUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    @Override
    @Transactional
    public LeadResponse createLead(CreateLeadRequest request) {
        log.info("Creating new lead for company: {}", request.getCompanyName());
        
        Lead lead = leadMapper.toEntity(request);
        lead.setLeadCode(businessCodeGeneratorService.generateTempCode());
        lead.setStatus(LeadStatus.NEW);
        
        User currentUser = getCurrentAuthenticatedUser();
        if (currentUser.getRole() == Role.SALES || currentUser.getRole() == Role.SUPPORT) {
            lead.setAssignedTo(currentUser);
        } else {
            if (request.getAssignedToId() != null) {
                User assignedTo = userRepository.findByIdAndIsDeletedFalse(request.getAssignedToId())
                        .orElseThrow(() -> new ResourceNotFoundException("Assigned user not found"));
                lead.setAssignedTo(assignedTo);
            }
        }

        Lead savedLead = leadRepository.saveAndFlush(lead);
        businessCodeGeneratorService.assignLeadCode(savedLead);
        log.info("Lead created successfully with ID: {}, Code: {}", savedLead.getId(), savedLead.getLeadCode());

        eventPublisher.publishEvent(new LeadEvent(this, RecordActivityRequest.builder()
                .entityType(EntityType.LEAD)
                .entityId(savedLead.getId())
                .entityName(savedLead.getCompanyName())
                .activityType(ActivityType.CREATE)
                .title("Lead Created")
                .description("New lead created for " + savedLead.getCompanyName())
                .severity(Severity.SUCCESS)
                .icon("user-plus")
                .build()));

        return leadMapper.toResponse(savedLead);
    }

    @Override
    @Transactional
    public LeadResponse updateLead(Long id, UpdateLeadRequest request) {
        log.info("Updating lead with ID: {}", id);
        Lead lead = getActiveLead(id);
        
        if (lead.isConverted()) {
            throw new BadRequestException("Converted leads cannot be updated.");
        }
        
        User currentUser = getCurrentAuthenticatedUser();
        if (currentUser.getRole() == Role.SALES || currentUser.getRole() == Role.SUPPORT) {
            if (lead.getAssignedTo() != null && !lead.getAssignedTo().getId().equals(currentUser.getId())) {
                 throw new AccessDeniedException("Sales and Support representatives can only update leads assigned to them.");
            }
        }

        leadMapper.updateEntity(lead, request);
        
        if (currentUser.getRole() == Role.ADMIN || currentUser.getRole() == Role.CRM_MANAGER) {
            if (request.getAssignedToId() != null) {
                if (lead.getAssignedTo() == null || !lead.getAssignedTo().getId().equals(request.getAssignedToId())) {
                    User assignedTo = userRepository.findByIdAndIsDeletedFalse(request.getAssignedToId())
                            .orElseThrow(() -> new ResourceNotFoundException("Assigned user not found"));
                    lead.setAssignedTo(assignedTo);
                }
            } else {
                lead.setAssignedTo(null);
            }
        }

        Lead savedLead = leadRepository.save(lead);
        return leadMapper.toResponse(savedLead);
    }

    @Override
    @Transactional
    public void deleteLead(Long id) {
        log.info("Deleting lead with ID: {}", id);
        Lead lead = getActiveLead(id);
        
        if (lead.isConverted()) {
            throw new BadRequestException("Converted leads cannot be deleted.");
        }
        
        lead.setDeleted(true);
        leadRepository.save(lead);
        log.info("Lead soft deleted successfully.");
    }

    @Override
    @Transactional(readOnly = true)
    public LeadResponse getLead(Long id) {
        Lead lead = getActiveLead(id);
        return leadMapper.toResponse(lead);
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<LeadSummaryResponse> getAllLeads(Pageable pageable) {
        User currentUser = getCurrentAuthenticatedUser();
        // HR roles don't manage CRM leads — return empty page
        if (currentUser.getRole() == Role.HR_MANAGER || currentUser.getRole() == Role.HR_EXECUTIVE) {
            return PageResponse.<LeadSummaryResponse>builder()
                    .content(new java.util.ArrayList<>())
                    .pageNumber(0).pageSize(pageable.getPageSize())
                    .totalElements(0).totalPages(0).isLast(true).build();
        }
        Page<Lead> leadsPage = leadRepository.findAll((root, query, cb) -> {
            Predicate notDeleted = cb.isFalse(root.get("isDeleted"));
            if (currentUser.getRole() == Role.SALES || currentUser.getRole() == Role.SUPPORT) {
                return cb.and(notDeleted, cb.equal(root.get("assignedTo").get("id"), currentUser.getId()));
            }
            return notDeleted;
        }, pageable);
        return mapToPageResponse(leadsPage);
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<LeadSummaryResponse> searchLeads(String queryStr, String status, String rating, String source, Boolean converted, Long assignedTo, Pageable pageable) {
        User currentUser = getCurrentAuthenticatedUser();
        
        // HR roles do not manage CRM leads — return empty page
        if (currentUser.getRole() == Role.HR_MANAGER || currentUser.getRole() == Role.HR_EXECUTIVE) {
            return PageResponse.<LeadSummaryResponse>builder()
                    .content(new java.util.ArrayList<>())
                    .pageNumber(0)
                    .pageSize(pageable.getPageSize())
                    .totalElements(0)
                    .totalPages(0)
                    .isLast(true)
                    .build();
        }
        
        Specification<Lead> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            predicates.add(cb.isFalse(root.get("isDeleted")));
            
            if (currentUser.getRole() == Role.SALES || currentUser.getRole() == Role.SUPPORT) {
                predicates.add(cb.equal(root.get("assignedTo").get("id"), currentUser.getId()));
            }
            
            if (queryStr != null && !queryStr.trim().isEmpty()) {
                String likePattern = "%" + queryStr.toLowerCase() + "%";
                Predicate companyNamePred = cb.like(cb.lower(root.get("companyName")), likePattern);
                Predicate firstNamePred = cb.like(cb.lower(root.get("firstName")), likePattern);
                Predicate lastNamePred = cb.like(cb.lower(root.get("lastName")), likePattern);
                Predicate emailPred = cb.like(cb.lower(root.get("email")), likePattern);
                Predicate leadCodePred = cb.like(cb.lower(root.get("leadCode")), likePattern);
                predicates.add(cb.or(companyNamePred, firstNamePred, lastNamePred, emailPred, leadCodePred));
            }
            
            if (status != null && !status.isEmpty()) {
                predicates.add(cb.equal(root.get("status"), LeadStatus.valueOf(status.toUpperCase())));
            }
            if (rating != null && !rating.isEmpty()) {
                predicates.add(cb.equal(root.get("rating"), com.crm.backend.lead.entity.LeadRating.valueOf(rating.toUpperCase())));
            }
            if (source != null && !source.isEmpty()) {
                predicates.add(cb.equal(root.get("leadSource"), com.crm.backend.lead.entity.LeadSource.valueOf(source.toUpperCase())));
            }
            if (converted != null) {
                predicates.add(cb.equal(root.get("converted"), converted));
            }
            if (assignedTo != null) {
                predicates.add(cb.equal(root.get("assignedTo").get("id"), assignedTo));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };

        Page<Lead> leadsPage = leadRepository.findAll(spec, pageable);
        return mapToPageResponse(leadsPage);
    }

    @Override
    @Transactional
    public LeadResponse assignLead(Long id, Long userId) {
        Lead lead = getActiveLead(id);
        
        if (lead.isConverted()) {
            throw new BadRequestException("Converted leads cannot be reassigned.");
        }
        
        User assignedTo = userRepository.findByIdAndIsDeletedFalse(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Assigned user not found"));
                
        lead.setAssignedTo(assignedTo);
        Lead savedLead = leadRepository.save(lead);
        log.info("Lead ID: {} assigned to User ID: {}", id, userId);
        
        eventPublisher.publishEvent(new LeadEvent(this, RecordActivityRequest.builder()
                .entityType(EntityType.LEAD)
                .entityId(savedLead.getId())
                .entityName(savedLead.getCompanyName())
                .activityType(ActivityType.ASSIGN)
                .title("Lead Assigned")
                .description("Lead assigned to " + assignedTo.getFirstName() + " " + assignedTo.getLastName())
                .severity(Severity.INFO)
                .icon("user-check")
                .build()));

        return leadMapper.toResponse(savedLead);
    }

    @Override
    @Transactional
    public LeadResponse updateStatus(Long id, UpdateLeadStatusRequest request) {
        Lead lead = getActiveLead(id);
        
        if (lead.isConverted()) {
            throw new BadRequestException("Converted leads cannot have their status updated.");
        }
        
        if (request.getStatus() == LeadStatus.CONVERTED) {
            throw new BadRequestException("Cannot set status to CONVERTED manually. Use the convert endpoint.");
        }
        
        User currentUser = getCurrentAuthenticatedUser();
        if (currentUser.getRole() == Role.SALES) {
            if (lead.getAssignedTo() != null && !lead.getAssignedTo().getId().equals(currentUser.getId())) {
                 throw new AccessDeniedException("Sales representatives can only update status for leads assigned to them.");
            }
        }
        
        lead.setStatus(request.getStatus());
        Lead savedLead = leadRepository.save(lead);
        
        Severity severity = request.getStatus() == LeadStatus.LOST ? Severity.WARNING : Severity.INFO;
        
        eventPublisher.publishEvent(new LeadEvent(this, RecordActivityRequest.builder()
                .entityType(EntityType.LEAD)
                .entityId(savedLead.getId())
                .entityName(savedLead.getCompanyName())
                .activityType(ActivityType.STATUS_CHANGE)
                .title(request.getStatus() == LeadStatus.LOST ? "Lead Lost" : "Status Changed")
                .description("Lead status changed to " + request.getStatus())
                .severity(severity)
                .icon(request.getStatus() == LeadStatus.LOST ? "x-circle" : "refresh-cw")
                .build()));

        return leadMapper.toResponse(savedLead);
    }

    @Override
    @Transactional
    public ConvertLeadResponse convertLead(Long id, ConvertLeadRequest request) {
        long startTime = System.currentTimeMillis();
        log.info("Converting Lead ID: {}", id);
        Lead lead = getActiveLead(id);
        
        if (lead.isConverted()) {
            throw new BadRequestException("Lead is already converted.");
        }
        
        if (lead.getStatus() == LeadStatus.LOST) {
            throw new BadRequestException("Lost leads cannot be converted.");
        }
        
        User currentUser = getCurrentAuthenticatedUser();
        if (currentUser.getRole() == Role.SALES || currentUser.getRole() == Role.SUPPORT) {
            if (lead.getAssignedTo() != null && !lead.getAssignedTo().getId().equals(currentUser.getId())) {
                 throw new AccessDeniedException("Sales and Support representatives can only convert leads assigned to them.");
            }
        }
        
        if (customerRepository.findByEmailIgnoreCaseAndIsDeletedFalse(lead.getEmail()).isPresent()) {
            throw new BadRequestException("A customer with this email already exists.");
        }
        
        // 1. Create and Save Customer
        Customer customer = new Customer();
        customer.setCustomerCode(businessCodeGeneratorService.generateTempCode());
        customer.setCompanyName(lead.getCompanyName());
        customer.setContactPerson(lead.getFirstName() + " " + lead.getLastName());
        customer.setEmail(lead.getEmail());
        customer.setPhone(lead.getPhone());
        customer.setWebsite(lead.getWebsite());
        customer.setIndustry(lead.getIndustry());
        customer.setCity(lead.getCity());
        customer.setState(lead.getState());
        customer.setCountry(lead.getCountry());
        customer.setCustomerType(com.crm.backend.customer.entity.CustomerType.BUSINESS);
        customer.setStatus(com.crm.backend.customer.entity.CustomerStatus.ACTIVE);
        
        Customer savedCustomer = customerRepository.saveAndFlush(customer);
        businessCodeGeneratorService.assignCustomerCode(savedCustomer);
        
        // 2. Create and Save Primary Contact
        Contact contact = new Contact();
        contact.setContactCode(businessCodeGeneratorService.generateTempCode());
        contact.setFirstName(lead.getFirstName());
        contact.setLastName(lead.getLastName());
        contact.setEmail(lead.getEmail());
        contact.setPhone(lead.getPhone());
        contact.setDesignation("Primary Contact");
        contact.setPrimary(true);
        contact.setCustomer(savedCustomer);
        
        Contact savedContact = contactRepository.saveAndFlush(contact);
        businessCodeGeneratorService.assignContactCode(savedContact);
        
        // 3. Optional: Create Task
        Long taskId = null;
        if (request.isCreateInitialTask()) {
            Task task = new Task();
            task.setTaskCode(businessCodeGeneratorService.generateTempCode());
            task.setTitle(request.getTaskTitle() != null ? request.getTaskTitle() : "Initial Follow-up");
            task.setDescription(request.getTaskDescription());
            task.setCustomer(savedCustomer);
            task.setContact(savedContact);
            
            if (request.getTaskAssignedToId() != null) {
                User assignee = userRepository.findByIdAndIsDeletedFalse(request.getTaskAssignedToId())
                    .orElse(getCurrentAuthenticatedUser());
                task.setAssignedTo(assignee);
            } else {
                task.setAssignedTo(lead.getAssignedTo() != null ? lead.getAssignedTo() : getCurrentAuthenticatedUser());
            }
            
            task.setTaskType(TaskType.FOLLOW_UP);
            task.setPriority(TaskPriority.HIGH);
            task.setStatus(TaskStatus.NEW);
            task.setStartDate(LocalDateTime.now().toLocalDate());
            task.setDueDate(request.getTaskDueDate() != null ? request.getTaskDueDate().toLocalDate() : LocalDateTime.now().plusDays(1).toLocalDate());
            
            Task savedTask = taskRepository.saveAndFlush(task);
            businessCodeGeneratorService.assignTaskCode(savedTask);
            taskId = savedTask.getId();
        }
        
        // 4. Optional: Create Deal
        if (request.isCreateDeal()) {
            Deal deal = new Deal();
            deal.setDealCode(businessCodeGeneratorService.generateTempCode());
            deal.setTitle(request.getDealTitle() != null ? request.getDealTitle() : lead.getCompanyName() + " Deal");
            deal.setCustomer(savedCustomer);
            deal.setContact(savedContact);
            deal.setValue(request.getDealValue() != null ? request.getDealValue() : java.math.BigDecimal.ZERO);
            deal.setProbability(10);
            deal.setStage(DealStage.PROSPECTING);
            deal.setStatus(DealStatus.ACTIVE);
            deal.setCloseDate(request.getDealExpectedCloseDate());
            deal.setAssignedTo(lead.getAssignedTo() != null ? lead.getAssignedTo() : getCurrentAuthenticatedUser());
            Deal savedDeal = dealRepository.saveAndFlush(deal);
            businessCodeGeneratorService.assignDealCode(savedDeal);
        }
        
        // 5. Update Lead
        lead.setConverted(true);
        lead.setStatus(LeadStatus.CONVERTED);
        lead.setConvertedDate(LocalDateTime.now());
        lead.setConvertedCustomer(savedCustomer);
        leadRepository.save(lead);
        
        long executionTime = System.currentTimeMillis() - startTime;
        log.info("Lead Conversion Complete | Lead ID: {} | Customer ID: {} ({}) | Contact ID: {} ({}) | Exec Time: {}ms",
                id, 
                savedCustomer.getId(), savedCustomer.getCustomerCode(), 
                savedContact.getId(), savedContact.getContactCode(), 
                executionTime);
        
        eventPublisher.publishEvent(new LeadEvent(this, RecordActivityRequest.builder()
                .entityType(EntityType.LEAD)
                .entityId(lead.getId())
                .entityName(lead.getCompanyName())
                .activityType(ActivityType.CONVERT)
                .title("Lead Converted")
                .description("Lead converted to customer: " + savedCustomer.getCompanyName())
                .severity(Severity.SUCCESS)
                .icon("award")
                .build()));

        return ConvertLeadResponse.builder()
                .leadId(lead.getId())
                .customerId(savedCustomer.getId())
                .contactId(savedContact.getId())
                .taskId(taskId)
                .build();
    }

    private Lead getActiveLead(Long id) {
        return leadRepository.findByIdAndIsDeletedFalse(id)
                .orElseThrow(() -> new ResourceNotFoundException("Lead not found with id: " + id));
    }
    
    private PageResponse<LeadSummaryResponse> mapToPageResponse(Page<Lead> page) {
        List<LeadSummaryResponse> content = page.getContent().stream()
                .map(leadMapper::toSummaryResponse)
                .collect(Collectors.toList());
        
        return PageResponse.<LeadSummaryResponse>builder()
                .content(content)
                .pageNumber(page.getNumber())
                .pageSize(page.getSize())
                .totalElements(page.getTotalElements())
                .totalPages(page.getTotalPages())
                .isLast(page.isLast())
                .build();
    }
}



