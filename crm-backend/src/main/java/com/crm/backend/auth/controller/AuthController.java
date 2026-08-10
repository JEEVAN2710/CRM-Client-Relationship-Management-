package com.crm.backend.auth.controller;

import com.crm.backend.auth.dto.AuthenticationResponse;
import com.crm.backend.auth.dto.LoginRequest;
import com.crm.backend.auth.dto.RegisterRequest;
import com.crm.backend.auth.dto.UpdateProfileRequest;
import com.crm.backend.auth.dto.UserDto;
import com.crm.backend.auth.service.AuthService;
import com.crm.backend.common.ApiResponse;
import com.crm.backend.exception.BadRequestException;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;

/**
 * Controller exposing RESTful APIs for user registration, authentication, and profile updates.
 */
@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@Tag(name = "Authentication", description = "Endpoints for user registration, authentication, and profile management")
public class AuthController {

    private final AuthService authService;

    /**
     * Registers a new user account with BCrypt password hashing.
     *
     * @param request the registration payload
     * @return ResponseEntity containing ApiResponse with AuthenticationResponse (JWT token & user details)
     */
    @PostMapping("/register")
    @Operation(summary = "Register a new user", description = "Creates a new user account with BCrypt password hashing and returns a JWT token.")
    public ResponseEntity<ApiResponse<AuthenticationResponse>> register(@Valid @RequestBody RegisterRequest request) {
        AuthenticationResponse response = authService.register(request);
        return new ResponseEntity<>(
                ApiResponse.success("User registered successfully", response),
                HttpStatus.CREATED
        );
    }

    /**
     * Authenticates user credentials and issues a signed JWT token.
     *
     * @param request the login payload containing email and password
     * @return ResponseEntity containing ApiResponse with AuthenticationResponse
     */
    @PostMapping("/login")
    @Operation(summary = "User login", description = "Authenticates user credentials and returns a JWT token.")
    public ResponseEntity<ApiResponse<AuthenticationResponse>> login(@Valid @RequestBody LoginRequest request) {
        AuthenticationResponse response = authService.login(request);
        return ResponseEntity.ok(
                ApiResponse.success("User logged in successfully", response)
        );
    }

    /**
     * Updates profile details (first name, last name, phone, password) for the authenticated user.
     *
     * @param request profile update request payload
     * @param principal authenticated user principal
     * @return ResponseEntity containing ApiResponse with updated UserDto
     */
    @PutMapping("/profile")
    @Operation(summary = "Update user profile", description = "Updates profile details and optionally password for the logged-in user.")
    public ResponseEntity<ApiResponse<UserDto>> updateProfile(
            @Valid @RequestBody UpdateProfileRequest request,
            Principal principal) {
        if (principal == null) {
            throw new BadRequestException("User is not authenticated");
        }
        UserDto response = authService.updateProfile(principal.getName(), request);
        return ResponseEntity.ok(ApiResponse.success("Profile updated successfully", response));
    }
}


