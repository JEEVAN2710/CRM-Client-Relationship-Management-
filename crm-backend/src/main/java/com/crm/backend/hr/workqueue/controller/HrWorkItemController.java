package com.crm.backend.hr.workqueue.controller;

import com.crm.backend.common.ApiResponse;
import com.crm.backend.hr.workqueue.dto.HrWorkItemRequest;
import com.crm.backend.hr.workqueue.dto.HrWorkItemResponse;
import com.crm.backend.hr.workqueue.service.HrWorkItemService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/hr/workqueue")
@RequiredArgsConstructor
@Tag(name = "HR Work Queue", description = "Endpoints for managing HR work queue items")
public class HrWorkItemController {

    private final HrWorkItemService service;

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'HR_MANAGER', 'HR_EXECUTIVE')")
    @Operation(summary = "Create HR Work Item", description = "Creates a new HR Work Item.")
    public ResponseEntity<ApiResponse<HrWorkItemResponse>> createItem(@Valid @RequestBody HrWorkItemRequest request) {
        HrWorkItemResponse response = service.createItem(request);
        return new ResponseEntity<>(ApiResponse.success("Item created successfully", response), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR_MANAGER', 'HR_EXECUTIVE')")
    @Operation(summary = "Update HR Work Item", description = "Updates an existing HR Work Item.")
    public ResponseEntity<ApiResponse<HrWorkItemResponse>> updateItem(
            @PathVariable Long id, @Valid @RequestBody HrWorkItemRequest request) {
        HrWorkItemResponse response = service.updateItem(id, request);
        return ResponseEntity.ok(ApiResponse.success("Item updated successfully", response));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR_MANAGER', 'HR_EXECUTIVE')")
    @Operation(summary = "Get HR Work Item", description = "Retrieves an HR Work Item by ID.")
    public ResponseEntity<ApiResponse<HrWorkItemResponse>> getItem(@PathVariable Long id) {
        HrWorkItemResponse response = service.getItem(id);
        return ResponseEntity.ok(ApiResponse.success("Item retrieved successfully", response));
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'HR_MANAGER', 'HR_EXECUTIVE')")
    @Operation(summary = "Get all HR Work Items", description = "Retrieves all HR Work Items.")
    public ResponseEntity<ApiResponse<List<HrWorkItemResponse>>> getAllItems() {
        List<HrWorkItemResponse> response = service.getAllItems();
        return ResponseEntity.ok(ApiResponse.success("Items retrieved successfully", response));
    }

    @GetMapping("/assignee/{assigneeId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR_MANAGER', 'HR_EXECUTIVE')")
    @Operation(summary = "Get HR Work Items by Assignee", description = "Retrieves HR Work Items for a specific user.")
    public ResponseEntity<ApiResponse<List<HrWorkItemResponse>>> getItemsByAssignee(@PathVariable Long assigneeId) {
        List<HrWorkItemResponse> response = service.getItemsByAssignee(assigneeId);
        return ResponseEntity.ok(ApiResponse.success("Items retrieved successfully", response));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR_MANAGER')")
    @Operation(summary = "Delete HR Work Item", description = "Deletes an HR Work Item.")
    public ResponseEntity<ApiResponse<Void>> deleteItem(@PathVariable Long id) {
        service.deleteItem(id);
        return ResponseEntity.ok(ApiResponse.success("Item deleted successfully", null));
    }
}
