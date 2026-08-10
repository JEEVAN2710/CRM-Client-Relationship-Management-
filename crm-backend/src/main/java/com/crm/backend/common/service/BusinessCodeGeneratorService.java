package com.crm.backend.common.service;

import com.crm.backend.activity.entity.Activity;
import com.crm.backend.activity.repository.ActivityRepository;
import com.crm.backend.contact.entity.Contact;
import com.crm.backend.contact.repository.ContactRepository;
import com.crm.backend.customer.entity.Customer;
import com.crm.backend.customer.repository.CustomerRepository;
import com.crm.backend.deal.entity.Deal;
import com.crm.backend.deal.repository.DealRepository;
import com.crm.backend.lead.entity.Lead;
import com.crm.backend.lead.repository.LeadRepository;
import com.crm.backend.task.entity.Task;
import com.crm.backend.task.repository.TaskRepository;
import com.crm.backend.project.entity.Project;
import com.crm.backend.project.repository.ProjectRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

/**
 * Centralized Business Code Generator Service.
 * Implements Option A (Database Primary Key generation strategy) to ensure 100% thread-safety,
 * scalability, and immunity to gaps caused by deleted records.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class BusinessCodeGeneratorService {

    private final ContactRepository contactRepository;
    private final CustomerRepository customerRepository;
    private final DealRepository dealRepository;
    private final TaskRepository taskRepository;
    private final LeadRepository leadRepository;
    private final ActivityRepository activityRepository;
    private final ProjectRepository projectRepository;

    /**
     * Generates a universally unique temporary code (e.g. TMP-123E4567).
     * Used exclusively to satisfy non-null and unique constraints prior to the primary flush.
     */
    public String generateTempCode() {
        return "TMP-" + UUID.randomUUID().toString().substring(0, 10).toUpperCase();
    }

    @Transactional(propagation = Propagation.MANDATORY)
    public void assignContactCode(Contact contact) {
        if (contact.getId() == null) {
            throw new IllegalStateException("Entity must be persisted before assigning a business code.");
        }
        contact.setContactCode(String.format("CNT-%06d", contact.getId()));
        contactRepository.save(contact);
    }

    @Transactional(propagation = Propagation.MANDATORY)
    public void assignCustomerCode(Customer customer) {
        if (customer.getId() == null) {
            throw new IllegalStateException("Entity must be persisted before assigning a business code.");
        }
        customer.setCustomerCode(String.format("CUST-%06d", customer.getId()));
        customerRepository.save(customer);
    }

    @Transactional(propagation = Propagation.MANDATORY)
    public void assignDealCode(Deal deal) {
        if (deal.getId() == null) {
            throw new IllegalStateException("Entity must be persisted before assigning a business code.");
        }
        deal.setDealCode(String.format("DEAL-%06d", deal.getId()));
        dealRepository.save(deal);
    }

    @Transactional(propagation = Propagation.MANDATORY)
    public void assignTaskCode(Task task) {
        if (task.getId() == null) {
            throw new IllegalStateException("Entity must be persisted before assigning a business code.");
        }
        task.setTaskCode(String.format("TASK-%06d", task.getId()));
        taskRepository.save(task);
    }

    @Transactional(propagation = Propagation.MANDATORY)
    public void assignLeadCode(Lead lead) {
        if (lead.getId() == null) {
            throw new IllegalStateException("Entity must be persisted before assigning a business code.");
        }
        lead.setLeadCode(String.format("LEAD-%06d", lead.getId()));
        leadRepository.save(lead);
    }

    @Transactional(propagation = Propagation.MANDATORY)
    public void assignActivityCode(Activity activity) {
        if (activity.getId() == null) {
            throw new IllegalStateException("Entity must be persisted before assigning a business code.");
        }
        activity.setActivityCode(String.format("ACT-%06d", activity.getId()));
        activityRepository.save(activity);
    }

    @Transactional(propagation = Propagation.MANDATORY)
    public void assignProjectCode(Project project) {
        if (project.getId() == null) {
            throw new IllegalStateException("Entity must be persisted before assigning a business code.");
        }
        project.setProjectCode(String.format("PRJ-%06d", project.getId()));
        projectRepository.save(project);
    }
}


