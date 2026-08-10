package com.crm.backend.workqueue.service;

import com.crm.backend.auth.entity.Role;
import com.crm.backend.auth.entity.User;
import com.crm.backend.auth.repository.UserRepository;
import com.crm.backend.exception.BadRequestException;
import com.crm.backend.exception.ResourceNotFoundException;
import com.crm.backend.task.entity.Task;
import com.crm.backend.task.entity.TaskStatus;
import com.crm.backend.task.repository.TaskRepository;
import com.crm.backend.lead.entity.Lead;
import com.crm.backend.lead.entity.LeadStatus;
import com.crm.backend.lead.repository.LeadRepository;
import com.crm.backend.deal.entity.Deal;
import com.crm.backend.deal.entity.DealStatus;
import com.crm.backend.deal.repository.DealRepository;
import com.crm.backend.workqueue.dto.WorkQueueItemDto;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

/**
 * Implementation of {@link WorkQueueService} delivering dynamic role-based work items.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class WorkQueueServiceImpl implements WorkQueueService {

    private final TaskRepository taskRepository;
    private final UserRepository userRepository;
    private final LeadRepository leadRepository;
    private final DealRepository dealRepository;

    @Override
    @Transactional(readOnly = true)
    public List<WorkQueueItemDto> getWorkQueueItems() {
        User currentUser = getCurrentAuthenticatedUser();
        Role role = currentUser.getRole();
        log.info("Fetching work queue for user: {} with role: {}", currentUser.getEmail(), role);

        Specification<Task> spec;
        Specification<Lead> leadSpec;
        Specification<Deal> dealSpec;
        
        LocalDate sevenDaysFromNow = LocalDate.now().plusDays(7);

        if (role == Role.ADMIN) {
            // ADMIN: All active, non-completed tasks across organization
            spec = (root, query, cb) -> cb.and(
                    cb.equal(root.get("isDeleted"), false),
                    cb.notEqual(root.get("status"), TaskStatus.COMPLETED),
                    cb.notEqual(root.get("status"), TaskStatus.CANCELLED)
            );
            leadSpec = (root, query, cb) -> cb.and(
                    cb.equal(root.get("isDeleted"), false),
                    cb.or(
                            cb.equal(root.get("status"), LeadStatus.NEW),
                            cb.equal(root.get("status"), LeadStatus.QUALIFIED)
                    )
            );
            dealSpec = (root, query, cb) -> cb.and(
                    cb.equal(root.get("isDeleted"), false),
                    cb.equal(root.get("status"), DealStatus.ACTIVE),
                    cb.isNotNull(root.get("closeDate")),
                    cb.lessThanOrEqualTo(root.get("closeDate"), sevenDaysFromNow)
            );
        } else if (role == Role.HR_MANAGER || role == Role.HR_EXECUTIVE) {
            // HR roles: No CRM work queue - return empty specs (HR queue is separate)
            log.info("HR role {} detected, returning empty CRM work queue", role);
            return new ArrayList<>();
        } else if (role == Role.CRM_MANAGER) {
            // MANAGER: Team work items
            spec = (root, query, cb) -> cb.and(
                    cb.equal(root.get("isDeleted"), false),
                    cb.notEqual(root.get("status"), TaskStatus.COMPLETED),
                    cb.notEqual(root.get("status"), TaskStatus.CANCELLED),
                    cb.or(
                            cb.equal(root.get("assignedTo").get("id"), currentUser.getId()),
                            cb.equal(root.get("createdBy"), currentUser.getEmail()),
                            root.get("assignedTo").get("role").in(Role.SALES, Role.SUPPORT)
                    )
            );
            leadSpec = (root, query, cb) -> cb.and(
                    cb.equal(root.get("isDeleted"), false),
                    cb.or(
                            cb.equal(root.get("status"), LeadStatus.NEW),
                            cb.equal(root.get("status"), LeadStatus.QUALIFIED)
                    ),
                    cb.or(
                            cb.equal(root.get("assignedTo").get("id"), currentUser.getId()),
                            cb.isNull(root.get("assignedTo")),
                            root.get("assignedTo").get("role").in(Role.SALES, Role.SUPPORT)
                    )
            );
            dealSpec = (root, query, cb) -> cb.and(
                    cb.equal(root.get("isDeleted"), false),
                    cb.equal(root.get("status"), DealStatus.ACTIVE),
                    cb.isNotNull(root.get("closeDate")),
                    cb.lessThanOrEqualTo(root.get("closeDate"), sevenDaysFromNow),
                    cb.or(
                            cb.equal(root.get("assignedTo").get("id"), currentUser.getId()),
                            cb.isNull(root.get("assignedTo")),
                            root.get("assignedTo").get("role").in(Role.SALES, Role.SUPPORT)
                    )
            );
        } else {
            // SALES / SUPPORT: Personal work items only
            spec = (root, query, cb) -> cb.and(
                    cb.equal(root.get("isDeleted"), false),
                    cb.notEqual(root.get("status"), TaskStatus.COMPLETED),
                    cb.notEqual(root.get("status"), TaskStatus.CANCELLED),
                    cb.equal(root.get("assignedTo").get("id"), currentUser.getId())
            );
            leadSpec = (root, query, cb) -> cb.and(
                    cb.equal(root.get("isDeleted"), false),
                    cb.or(
                            cb.equal(root.get("status"), LeadStatus.NEW),
                            cb.equal(root.get("status"), LeadStatus.QUALIFIED)
                    ),
                    cb.equal(root.get("assignedTo").get("id"), currentUser.getId())
            );
            dealSpec = (root, query, cb) -> cb.and(
                    cb.equal(root.get("isDeleted"), false),
                    cb.equal(root.get("status"), DealStatus.ACTIVE),
                    cb.isNotNull(root.get("closeDate")),
                    cb.lessThanOrEqualTo(root.get("closeDate"), sevenDaysFromNow),
                    cb.equal(root.get("assignedTo").get("id"), currentUser.getId())
            );
        }

        List<WorkQueueItemDto> allItems = new ArrayList<>();

        try {
            List<Task> tasks = taskRepository.findAll(spec);
            List<WorkQueueItemDto> items = tasks.stream().map(t -> {
                String custName = "Unspecified Customer";
                try {
                    if (t.getCustomer() != null && t.getCustomer().getCompanyName() != null) {
                        custName = t.getCustomer().getCompanyName();
                    }
                } catch (Exception ignored) {}

                String assigneeName = "Unassigned";
                try {
                    if (t.getAssignedTo() != null) {
                        String fn = t.getAssignedTo().getFirstName() != null ? t.getAssignedTo().getFirstName() : "";
                        String ln = t.getAssignedTo().getLastName() != null ? t.getAssignedTo().getLastName() : "";
                        assigneeName = (fn + " " + ln).trim();
                    }
                } catch (Exception ignored) {}

                return WorkQueueItemDto.builder()
                        .id("wq-" + t.getId())
                        .taskId(t.getId())
                        .taskCode(t.getTaskCode())
                        .title(t.getTitle())
                        .category(t.getTaskType() != null ? t.getTaskType().name() : "GENERAL")
                        .customerName(custName)
                        .priority(t.getPriority() != null ? t.getPriority().name().toLowerCase() : "medium")
                        .status(t.getStatus() != null ? t.getStatus().name().toLowerCase() : "pending")
                        .dueDate(t.getDueDate() != null ? t.getDueDate().toString() : "TBD")
                        .assignedToName(assigneeName)
                        .itemType("TASK")
                        .build();
            }).collect(Collectors.toList());
            allItems.addAll(items);
        } catch (Exception e) {
            log.warn("Failed to fetch task work items for work queue: {}", e.getMessage());
        }

        try {
            List<Lead> leads = leadRepository.findAll(leadSpec);
            List<WorkQueueItemDto> leadItems = leads.stream().map(l -> {
                String assigneeName = "Unassigned";
                try {
                    if (l.getAssignedTo() != null) {
                        String fn = l.getAssignedTo().getFirstName() != null ? l.getAssignedTo().getFirstName() : "";
                        String ln = l.getAssignedTo().getLastName() != null ? l.getAssignedTo().getLastName() : "";
                        assigneeName = (fn + " " + ln).trim();
                    }
                } catch (Exception ignored) {}

                return WorkQueueItemDto.builder()
                        .id("lead-" + l.getId())
                        .taskId(l.getId())
                        .taskCode(l.getLeadCode())
                        .title("Follow up: " + (l.getCompanyName() != null ? l.getCompanyName() : "Lead"))
                        .category("LEAD")
                        .customerName((l.getFirstName() != null ? l.getFirstName() : "") + " " + (l.getLastName() != null ? l.getLastName() : ""))
                        .priority(l.getRating() != null && l.getRating().name().equals("HOT") ? "high" : "medium")
                        .status(l.getStatus() != null ? l.getStatus().name().toLowerCase() : "new")
                        .dueDate("TBD")
                        .assignedToName(assigneeName)
                        .itemType("LEAD")
                        .build();
            }).collect(Collectors.toList());
            allItems.addAll(leadItems);
        } catch (Exception e) {
            log.warn("Failed to fetch lead work items for work queue: {}", e.getMessage());
        }

        try {
            List<Deal> deals = dealRepository.findAll(dealSpec);
            List<WorkQueueItemDto> dealItems = deals.stream().map(d -> {
                String custName = "Unspecified";
                try {
                    if (d.getCustomer() != null && d.getCustomer().getCompanyName() != null) {
                        custName = d.getCustomer().getCompanyName();
                    }
                } catch (Exception ignored) {}

                String assigneeName = "Unassigned";
                try {
                    if (d.getAssignedTo() != null) {
                        String fn = d.getAssignedTo().getFirstName() != null ? d.getAssignedTo().getFirstName() : "";
                        String ln = d.getAssignedTo().getLastName() != null ? d.getAssignedTo().getLastName() : "";
                        assigneeName = (fn + " " + ln).trim();
                    }
                } catch (Exception ignored) {}

                return WorkQueueItemDto.builder()
                        .id("deal-" + d.getId())
                        .taskId(d.getId())
                        .taskCode(d.getDealCode())
                        .title("Closing soon: " + (d.getTitle() != null ? d.getTitle() : "Deal"))
                        .category("DEAL")
                        .customerName(custName)
                        .priority("high")
                        .status(d.getStage() != null ? d.getStage().name().toLowerCase() : "active")
                        .dueDate(d.getCloseDate() != null ? d.getCloseDate().toString() : "TBD")
                        .assignedToName(assigneeName)
                        .itemType("DEAL")
                        .build();
            }).collect(Collectors.toList());
            allItems.addAll(dealItems);
        } catch (Exception e) {
            log.warn("Failed to fetch deal work items for work queue: {}", e.getMessage());
        }

        return allItems;
    }

    private User getCurrentAuthenticatedUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())) {
            throw new BadRequestException("No authenticated user found in security context.");
        }
        String username = authentication.getName();
        log.debug("Resolved authenticated user from SecurityContext: {}", username);
        return userRepository.findByEmail(username)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", username));
    }
}



