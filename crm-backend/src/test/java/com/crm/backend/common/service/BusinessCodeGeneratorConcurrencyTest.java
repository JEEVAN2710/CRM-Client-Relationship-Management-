package com.crm.backend.common.service;

import com.crm.backend.customer.dto.CreateCustomerRequest;
import com.crm.backend.customer.entity.CustomerType;
import com.crm.backend.customer.service.CustomerService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

import java.util.Collections;
import java.util.List;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.stream.Collectors;
import java.util.stream.IntStream;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

@SpringBootTest
@ActiveProfiles("test")
public class BusinessCodeGeneratorConcurrencyTest {

    @Autowired
    private CustomerService customerService;

    @Test
    void testConcurrentCodeGenerationDoesNotProduceDuplicates() throws InterruptedException {
        int numberOfThreads = 100;
        ExecutorService executorService = Executors.newFixedThreadPool(numberOfThreads);
        CountDownLatch latch = new CountDownLatch(numberOfThreads);
        AtomicInteger successCount = new AtomicInteger(0);
        AtomicInteger failureCount = new AtomicInteger(0);

        List<Runnable> tasks = IntStream.range(0, numberOfThreads).mapToObj(i -> (Runnable) () -> {
            try {
                // By forcing parallel threads to attempt creation at the exact same millisecond,
                // we stress-test the new BusinessCodeGeneratorService.
                CreateCustomerRequest request = new CreateCustomerRequest();
                request.setCompanyName("Concurrent Corp " + i);
                request.setContactPerson("Person " + i);
                request.setEmail("concurrent" + i + "@example.com");
                request.setCustomerType(CustomerType.BUSINESS);
                
                customerService.createCustomer(request);
                successCount.incrementAndGet();
            } catch (Exception e) {
                System.err.println("Thread failed: " + e.getMessage());
                failureCount.incrementAndGet();
            } finally {
                latch.countDown();
            }
        }).collect(Collectors.toList());

        // Shuffle to randomize execution order slightly
        Collections.shuffle(tasks);

        for (Runnable task : tasks) {
            executorService.submit(task);
        }

        // Wait for all 100 threads to complete
        boolean completed = latch.await(60, TimeUnit.SECONDS);
        executorService.shutdown();

        assertTrue(completed, "Not all threads finished in time");
        assertEquals(100, successCount.get(), "All 100 requests should succeed without DuplicateKeyException");
        assertEquals(0, failureCount.get(), "There should be zero failures due to DataIntegrityViolationException");
    }
}
