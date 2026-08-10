package com.crm.backend.lead.service;

import com.crm.backend.auth.entity.Role;
import com.crm.backend.auth.entity.User;
import com.crm.backend.auth.repository.UserRepository;
import com.crm.backend.common.@Service
import org.springframework.stereotype.Service;

class LeadServiceConcurrencyTestService {
    
}.CodeGeneratorService;
import com.crm.backend.contact.repository.ContactRepository;
import com.crm.backend.customer.repository.CustomerRepository;
import com.crm.backend.lead.dto.ConvertLeadRequest;
import com.crm.backend.lead.entity.Lead;
import com.crm.backend.lead.entity.LeadSource;
import com.crm.backend.lead.entity.LeadStatus;
import com.crm.backend.lead.repository.LeadRepository;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.test.context.ActiveProfiles;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;

import static org.junit.jupiter.api.Assertions.assertEquals;

@SpringBootTest
@ActiveProfiles("test")
public class LeadServiceConcurrencyTest {

    @Autowired
    private LeadServiceImpl leadService;
    
    @Autowired
    private LeadRepository leadRepository;
    
    @Autowired
    private CustomerRepository customerRepository;
    
    @Autowired
    private ContactRepository contactRepository;
    
    @Autowired
    private UserRepository userRepository;

    private User testUser;
    private List<Long> leadIds = new ArrayList<>();

    @BeforeEach
    void setUp() {
        // Clear before start just in case
        leadRepository.deleteAll();
        contactRepository.deleteAll();
        customerRepository.deleteAll();
        
        // Setup mock user
        testUser = new User();
        testUser.setEmail("testadmin_concurrency@test.com");
        testUser.setPassword("password");
        testUser.setFirstName("Test");
        testUser.setLastName("Admin");
        testUser.setRole(Role.ADMIN);
        testUser = userRepository.save(testUser);
        
        SecurityContextHolder.getContext().setAuthentication(
            new UsernamePasswordAuthenticationToken(testUser.getEmail(), testUser.getPassword(), new ArrayList<>())
        );

        // Prepare 50 leads
        for (int i = 0; i < 50; i++) {
            Lead lead = new Lead();
            lead.setLeadCode("LEAD-TEST-" + i);
            lead.setCompanyName("Concurrency Company " + i);
            lead.setFirstName("First" + i);
            lead.setLastName("Last" + i);
            lead.setEmail("test" + i + "@concurrencycompany.com");
            lead.setPhone("1234567890");
            lead.setLeadSource(LeadSource.WEBSITE);
            lead.setStatus(LeadStatus.NEW);
            lead.setConverted(false);
            lead = leadRepository.save(lead);
            leadIds.add(lead.getId());
        }
    }

    @AfterEach
    void tearDown() {
        leadRepository.deleteAll();
        contactRepository.deleteAll();
        customerRepository.deleteAll();
        userRepository.delete(testUser);
        SecurityContextHolder.clearContext();
    }

    @Test
    void testConcurrentLeadConversion_shouldNotThrowDataIntegrityViolation() throws InterruptedException {
        int threadCount = 50;
        ExecutorService executorService = Executors.newFixedThreadPool(threadCount);
        CountDownLatch latch = new CountDownLatch(threadCount);
        AtomicInteger successCount = new AtomicInteger(0);
        AtomicInteger failureCount = new AtomicInteger(0);

        for (int i = 0; i < threadCount; i++) {
            final Long leadId = leadIds.get(i);
            executorService.submit(() -> {
                try {
                    // Using default constructor/setters since builder might not exist
                    ConvertLeadRequest request = new ConvertLeadRequest();
                    request.setCreateInitialTask(false);
                    request.setCreateDeal(false);
                    
                    // Bind the Security Context for this thread
                    SecurityContextHolder.getContext().setAuthentication(
                        new UsernamePasswordAuthenticationToken(testUser.getEmail(), testUser.getPassword(), new ArrayList<>())
                    );
                    
                    leadService.convertLead(leadId, request);
                    successCount.incrementAndGet();
                } catch (Exception e) {
                    failureCount.incrementAndGet();
                    e.printStackTrace();
                } finally {
                    latch.countDown();
                    SecurityContextHolder.clearContext();
                }
            });
        }

        latch.await(30, TimeUnit.SECONDS);
        executorService.shutdown();
        
        // Assert that all 50 conversions succeeded
        assertEquals(50, successCount.get(), "All leads should be converted successfully");
        assertEquals(0, failureCount.get(), "There should be no exceptions during concurrent conversion");
        
        long customerCount = customerRepository.count();
        long contactCount = contactRepository.count();
        
        // 50 total + whatever was in DB before (if we didn't wipe, but we did)
        assertEquals(50, customerCount, "Should have exactly 50 customers created");
        assertEquals(50, contactCount, "Should have exactly 50 contacts created");
    }
}
