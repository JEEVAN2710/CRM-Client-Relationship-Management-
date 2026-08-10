package com.crm.backend.lead.controller;

import com.crm.backend.common.ApiResponse;
import com.crm.backend.common.PageResponse;
import com.crm.backend.lead.dto.*;
import com.crm.backend.lead.service.LeadService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/leads")
@RequiredArgsConstructor
@Tag(name = "Lead Management", description = "Endpoints for Lead Management (CRUD, Search, Convert, Assign)")
public class LeadController {

    private final LeadService leadService;

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'CRM_MANAGER', 'SALES', 'SUPPORT')")
    @Operation(summary = "Create a new Lead", description = "Creates a new Lead. Accessible by ADMIN, MANAGER, SALES.")
    public ResponseEntity<ApiResponse<LeadResponse>> createLead(@Valid @RequestBody CreateLeadRequest request) {
        LeadResponse response = leadService.createLead(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Lead created successfully", response));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'CRM_MANAGER', 'SALES', 'SUPPORT')")
    @Operation(summary = "Update a Lead", description = "Updates an existing Lead. Sales can only update their own leads.")
    public ResponseEntity<ApiResponse<LeadResponse>> updateLead(
            @PathVariable Long id,
            @Valid @RequestBody UpdateLeadRequest request) {
        LeadResponse response = leadService.updateLead(id, request);
        return ResponseEntity.ok(ApiResponse.success("Lead updated successfully", response));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'CRM_MANAGER')")
    @Operation(summary = "Delete a Lead", description = "Soft deletes a Lead. Accessible by ADMIN, MANAGER.")
    public ResponseEntity<ApiResponse<Void>> deleteLead(@PathVariable Long id) {
        leadService.deleteLead(id);
        return ResponseEntity.ok(ApiResponse.success("Lead deleted successfully", null));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'CRM_MANAGER', 'SALES', 'SUPPORT')")
    @Operation(summary = "Get Lead Details", description = "Retrieves a Lead by ID.")
    public ResponseEntity<ApiResponse<LeadResponse>> getLead(@PathVariable Long id) {
        LeadResponse response = leadService.getLead(id);
        return ResponseEntity.ok(ApiResponse.success("Lead retrieved successfully", response));
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'CRM_MANAGER', 'HR_MANAGER', 'HR_EXECUTIVE', 'SALES', 'SUPPORT')")
    @Operation(summary = "Get all Leads", description = "Retrieves a paginated list of all active Leads.")
    public ResponseEntity<ApiResponse<PageResponse<LeadSummaryResponse>>> getAllLeads(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String direction) {
        Sort sort = direction.equalsIgnoreCase("asc") ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);
        
        PageResponse<LeadSummaryResponse> response = leadService.getAllLeads(pageable);
        return ResponseEntity.ok(ApiResponse.success("Leads retrieved successfully", response));
    }

    @GetMapping("/search")
    @PreAuthorize("hasAnyRole('ADMIN', 'CRM_MANAGER', 'HR_MANAGER', 'HR_EXECUTIVE', 'SALES', 'SUPPORT')")
    @Operation(summary = "Search and Filter Leads", description = "Advanced search and filter for Leads.")
    public ResponseEntity<ApiResponse<PageResponse<LeadSummaryResponse>>> searchLeads(
            @RequestParam(required = false) String query,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String rating,
            @RequestParam(required = false) String source,
            @RequestParam(required = false) Boolean converted,
            @RequestParam(required = false) Long assignedTo,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String direction) {
        Sort sort = direction.equalsIgnoreCase("asc") ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);
        
        PageResponse<LeadSummaryResponse> response = leadService.searchLeads(query, status, rating, source, converted, assignedTo, pageable);
        return ResponseEntity.ok(ApiResponse.success("Leads searched successfully", response));
    }

    @PatchMapping("/{id}/assign")
    @PreAuthorize("hasAnyRole('ADMIN', 'CRM_MANAGER')")
    @Operation(summary = "Assign a Lead", description = "Assigns a Lead to a specific user. Accessible by ADMIN, MANAGER.")
    public ResponseEntity<ApiResponse<LeadResponse>> assignLead(
            @PathVariable Long id,
            @RequestParam Long userId) {
        LeadResponse response = leadService.assignLead(id, userId);
        return ResponseEntity.ok(ApiResponse.success("Lead assigned successfully", response));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('ADMIN', 'CRM_MANAGER', 'SALES', 'SUPPORT')")
    @Operation(summary = "Update Lead Status", description = "Updates the status of a Lead. Sales can only update their own leads.")
    public ResponseEntity<ApiResponse<LeadResponse>> updateStatus(
            @PathVariable Long id,
            @Valid @RequestBody UpdateLeadStatusRequest request) {
        LeadResponse response = leadService.updateStatus(id, request);
        return ResponseEntity.ok(ApiResponse.success("Lead status updated successfully", response));
    }

    @PostMapping("/{id}/convert")
    @PreAuthorize("hasAnyRole('ADMIN', 'CRM_MANAGER', 'SALES', 'SUPPORT')")
    @Operation(summary = "Convert a Lead", description = "Converts a Lead into a Customer, Primary Contact, and optional Task. Accessible by ADMIN, MANAGER, SALES, SUPPORT.")
    public ResponseEntity<ApiResponse<ConvertLeadResponse>> convertLead(
            @PathVariable Long id,
            @RequestBody ConvertLeadRequest request) {
        ConvertLeadResponse response = leadService.convertLead(id, request);
        return ResponseEntity.ok(ApiResponse.success("Lead converted successfully", response));
    }
}


