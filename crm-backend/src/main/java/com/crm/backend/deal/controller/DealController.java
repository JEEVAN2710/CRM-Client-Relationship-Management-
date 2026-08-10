package com.crm.backend.deal.controller;

import com.crm.backend.common.PageResponse;
import com.crm.backend.deal.dto.*;
import com.crm.backend.deal.entity.DealStage;
import com.crm.backend.deal.entity.DealStatus;
import com.crm.backend.deal.service.DealService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/deals")
@RequiredArgsConstructor
public class DealController {

    private final DealService dealService;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'CRM_MANAGER', 'HR_MANAGER', 'HR_EXECUTIVE', 'SALES', 'SUPPORT')")
    public ResponseEntity<PageResponse<DealSummaryResponse>> getDeals(
            @RequestParam(required = false) String query,
            @RequestParam(required = false) DealStage stage,
            @RequestParam(required = false) DealStatus status,
            @RequestParam(required = false) Long assignedTo,
            @RequestParam(required = false) Long customerId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "DESC") String direction) {

        return ResponseEntity.ok(dealService.getDeals(query, stage, status, assignedTo, customerId, page, size, sortBy, direction));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'CRM_MANAGER', 'HR_MANAGER', 'HR_EXECUTIVE', 'SALES', 'SUPPORT')")
    public ResponseEntity<DealResponse> getDealById(@PathVariable Long id) {
        return ResponseEntity.ok(dealService.getDealById(id));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'CRM_MANAGER', 'SALES')")
    public ResponseEntity<DealResponse> createDeal(@Valid @RequestBody CreateDealRequest request) {
        return new ResponseEntity<>(dealService.createDeal(request), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'CRM_MANAGER', 'SALES', 'SUPPORT')")
    public ResponseEntity<DealResponse> updateDeal(
            @PathVariable Long id,
            @Valid @RequestBody UpdateDealRequest request) {
        return ResponseEntity.ok(dealService.updateDeal(id, request));
    }

    @PatchMapping("/{id}/stage")
    @PreAuthorize("hasAnyRole('ADMIN', 'CRM_MANAGER', 'SALES', 'SUPPORT')")
    public ResponseEntity<DealResponse> updateStage(
            @PathVariable Long id,
            @Valid @RequestBody UpdateDealStageRequest request) {
        return ResponseEntity.ok(dealService.updateStage(id, request));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'CRM_MANAGER')")
    public ResponseEntity<Void> deleteDeal(@PathVariable Long id) {
        dealService.deleteDeal(id);
        return ResponseEntity.noContent().build();
    }
}


