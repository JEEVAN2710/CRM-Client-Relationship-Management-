package com.crm.backend.auth.service;

import com.crm.backend.auth.dto.AuthenticationResponse;
import com.crm.backend.auth.dto.LoginRequest;
import com.crm.backend.auth.dto.RegisterRequest;
import com.crm.backend.auth.dto.UpdateProfileRequest;
import com.crm.backend.auth.dto.UserDto;
import com.crm.backend.auth.entity.Role;
import com.crm.backend.auth.entity.User;
import com.crm.backend.auth.mapper.UserMapper;
import com.crm.backend.auth.repository.UserRepository;
import com.crm.backend.exception.BadRequestException;
import com.crm.backend.exception.ResourceNotFoundException;
import com.crm.backend.security.JwtTokenProvider;
import com.crm.backend.security.SecurityUser;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider tokenProvider;
    private final AuthenticationManager authenticationManager;
    private final UserMapper userMapper;
    private final ApplicationEventPublisher eventPublisher;

    @Override
    @Transactional
    public AuthenticationResponse register(RegisterRequest request) {
        log.info("Attempting to register user with email: {}", request.getEmail());

        if (userRepository.existsByEmail(request.getEmail())) {
            throw new BadRequestException("Email address is already registered: " + request.getEmail());
        }

        Role userRole = (request.getRole() != null) ? request.getRole() : Role.SALES;

        User user = User.builder()
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .email(request.getEmail().toLowerCase().trim())
                .phone(request.getPhone() != null ? request.getPhone().trim() : null)
                .password(passwordEncoder.encode(request.getPassword()))
                .role(userRole)
                .enabled(true)
                .build();

        User savedUser = userRepository.save(user);
        log.info("User registered successfully with ID: {}", savedUser.getId());

        SecurityUser securityUser = SecurityUser.create(
                savedUser.getId(),
                savedUser.getEmail(),
                savedUser.getPassword(),
                List.of(savedUser.getRole().name()),
                savedUser.isEnabled()
        );

        Authentication authentication = new UsernamePasswordAuthenticationToken(
                securityUser,
                null,
                securityUser.getAuthorities()
        );

        String jwt = tokenProvider.generateToken(authentication);
        UserDto userDto = userMapper.toDto(savedUser);

        return AuthenticationResponse.builder()
                .token(jwt)
                .tokenType("Bearer")
                .user(userDto)
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public AuthenticationResponse login(LoginRequest request) {
        log.info("Attempting login for email: {}", request.getEmail());

        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.getEmail().toLowerCase().trim(),
                        request.getPassword()
                )
        );

        SecurityContextHolder.getContext().setAuthentication(authentication);

        String jwt = tokenProvider.generateToken(authentication);

        User user = userRepository.findByEmail(request.getEmail().toLowerCase().trim())
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", request.getEmail()));

        UserDto userDto = userMapper.toDto(user);

        log.info("User logged in successfully: {}", user.getEmail());

        return AuthenticationResponse.builder()
                .token(jwt)
                .tokenType("Bearer")
                .user(userDto)
                .build();
    }

    @Override
    @Transactional
    public UserDto updateProfile(String userEmail, UpdateProfileRequest request) {
        log.info("Updating profile for user: {}", userEmail);

        User user = userRepository.findByEmail(userEmail.toLowerCase().trim())
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", userEmail));

        user.setFirstName(request.getFirstName().trim());
        user.setLastName(request.getLastName().trim());
        user.setPhone(request.getPhone() != null ? request.getPhone().trim() : null);

        if (request.getPassword() != null && !request.getPassword().trim().isEmpty()) {
            String newPassword = request.getPassword().trim();
            if (newPassword.length() < 6) {
                throw new BadRequestException("Password must be at least 6 characters");
            }
            if (newPassword.length() > 16) {
                throw new BadRequestException("Password cannot exceed 16 characters");
            }
            user.setPassword(passwordEncoder.encode(newPassword));
            log.info("Password updated successfully for user: {}", userEmail);
        }

        User savedUser = userRepository.save(user);
        return userMapper.toDto(savedUser);
    }
}


