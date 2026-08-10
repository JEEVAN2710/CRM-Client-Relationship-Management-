package com.crm.backend.user.controller;

import com.crm.backend.auth.entity.Role;
import com.crm.backend.common.ApiResponse;
import com.crm.backend.common.PageResponse;
import com.crm.backend.user.dto.CreateUserRequest;
import com.crm.backend.user.dto.UpdateUserRequest;
import com.crm.backend.user.dto.UserResponse;
import com.crm.backend.user.dto.UserSearchCriteria;
import com.crm.backend.user.service.UserService;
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

/**
 * Controller exposing RESTful APIs for User Management (CRUD, Search, Activate, Deactivate).
 * Governed by Role-Based Access Control (RBAC):
 * - ADMIN: Full access to all endpoints.
 * - MANAGER: Read-only access to GET endpoints.
 * - SALES & SUPPORT: Denied access.
 */
@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
@Tag(name = "User Management", description = "Endpoints for user management, role assignments, activation, and search")
public class UserController {

    private final UserService userService;

    /**
     * Creates a new user account (Admin only).
     *
     * @param request creation request payload containing user details
     * @return ResponseEntity with created user details (HTTP 201 Created)
     */
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Create user", description = "Creates a new user account (Admin only).")
    public ResponseEntity<ApiResponse<UserResponse>> createUser(@Valid @RequestBody CreateUserRequest request) {
        UserResponse response = userService.createUser(request);
        return new ResponseEntity<>(
                ApiResponse.success("User created successfully", response),
                HttpStatus.CREATED
        );
    }

    /**
     * Retrieves user details by ID (Admin and Manager only).
     *
     * @param id primary key ID of the user
     * @return ResponseEntity with user details (HTTP 200 OK)
     */
    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'CRM_MANAGER')")
    @Operation(summary = "Get user by ID", description = "Fetches user details by user ID (Admin and Manager only).")
    public ResponseEntity<ApiResponse<UserResponse>> getUserById(@PathVariable Long id) {
        UserResponse response = userService.getUserById(id);
        return ResponseEntity.ok(ApiResponse.success("User retrieved successfully", response));
    }

    /**
     * Retrieves a paginated and sorted list of active users (Admin and Manager only).
     *
     * @param page    zero-based page index (default 0)
     * @param size    number of records per page (default 10)
     * @param sortBy  field name to sort by (default createdAt)
     * @param sortDir sort direction asc or desc (default desc)
     * @return ResponseEntity with paginated user results
     */
    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'CRM_MANAGER')")
    @Operation(summary = "Get all users", description = "Retrieves paginated list of users (Admin and Manager only).")
    public ResponseEntity<ApiResponse<PageResponse<UserResponse>>> getAllUsers(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir) {

        Sort sort = sortDir.equalsIgnoreCase(Sort.Direction.ASC.name()) ?
                Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);

        PageResponse<UserResponse> response = userService.getAllUsers(pageable);
        return ResponseEntity.ok(ApiResponse.success("Users retrieved successfully", response));
    }

    /**
     * Updates an existing user record (Admin only).
     *
     * @param id      user ID to update
     * @param request update payload
     * @return ResponseEntity with updated user details
     */
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Update user", description = "Updates existing user details (Admin only).")
    public ResponseEntity<ApiResponse<UserResponse>> updateUser(
            @PathVariable Long id,
            @Valid @RequestBody UpdateUserRequest request) {

        UserResponse response = userService.updateUser(id, request);
        return ResponseEntity.ok(ApiResponse.success("User updated successfully", response));
    }

    /**
     * Soft deletes a user record by ID (Admin only).
     *
     * @param id user ID to soft delete
     * @return ResponseEntity with empty body and success message
     */
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Soft delete user", description = "Soft deletes a user record by ID (Admin only).")
    public ResponseEntity<ApiResponse<Void>> deleteUser(@PathVariable Long id) {
        userService.deleteUser(id);
        return ResponseEntity.ok(ApiResponse.success("User deleted successfully", null));
    }

    /**
     * Activates a user account (Admin only).
     *
     * @param id user ID to activate
     * @return ResponseEntity with activated user details
     */
    @PatchMapping("/{id}/activate")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Activate user", description = "Activates a user account (Admin only).")
    public ResponseEntity<ApiResponse<UserResponse>> activateUser(@PathVariable Long id) {
        UserResponse response = userService.activateUser(id);
        return ResponseEntity.ok(ApiResponse.success("User activated successfully", response));
    }

    /**
     * Deactivates a user account (Admin only).
     *
     * @param id user ID to deactivate
     * @return ResponseEntity with deactivated user details
     */
    @PatchMapping("/{id}/deactivate")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Deactivate user", description = "Deactivates a user account (Admin only).")
    public ResponseEntity<ApiResponse<UserResponse>> deactivateUser(@PathVariable Long id) {
        UserResponse response = userService.deactivateUser(id);
        return ResponseEntity.ok(ApiResponse.success("User deactivated successfully", response));
    }

    /**
     * Filters users dynamically by name, email, role, or status with pagination (Admin and Manager only).
     *
     * @param name    optional name search pattern
     * @param email   optional email search pattern
     * @param role    optional role filter
     * @param status  optional status filter (true = enabled, false = disabled)
     * @param page    zero-based page index
     * @param size    number of records per page
     * @param sortBy  field name to sort by
     * @param sortDir sort direction asc or desc
     * @return ResponseEntity with search result page
     */
    @GetMapping("/search")
    @PreAuthorize("hasAnyRole('ADMIN', 'CRM_MANAGER')")
    @Operation(summary = "Search users", description = "Filters users by name, email, role, or status with pagination (Admin and Manager only).")
    public ResponseEntity<ApiResponse<PageResponse<UserResponse>>> searchUsers(
            @RequestParam(required = false) String name,
            @RequestParam(required = false) String email,
            @RequestParam(required = false) Role role,
            @RequestParam(required = false) Boolean status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir) {

        UserSearchCriteria criteria = UserSearchCriteria.builder()
                .name(name)
                .email(email)
                .role(role)
                .status(status)
                .build();

        Sort sort = sortDir.equalsIgnoreCase(Sort.Direction.ASC.name()) ?
                Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);

        PageResponse<UserResponse> response = userService.searchUsers(criteria, pageable);
        return ResponseEntity.ok(ApiResponse.success("Search results retrieved successfully", response));
    }
}


