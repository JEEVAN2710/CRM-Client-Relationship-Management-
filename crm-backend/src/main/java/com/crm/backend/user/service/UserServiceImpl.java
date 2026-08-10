package com.crm.backend.user.service;

import com.crm.backend.auth.entity.User;
import com.crm.backend.auth.repository.UserRepository;
import com.crm.backend.common.PageResponse;
import com.crm.backend.exception.BadRequestException;
import com.crm.backend.exception.ResourceNotFoundException;
import com.crm.backend.user.dto.CreateUserRequest;
import com.crm.backend.user.dto.UpdateUserRequest;
import com.crm.backend.user.dto.UserResponse;
import com.crm.backend.user.dto.UserSearchCriteria;
import com.crm.backend.user.mapper.UserManagementMapper;
import com.crm.backend.user.repository.UserSpecification;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

import com.crm.backend.hr.employee.repository.EmployeeRepository;
import com.crm.backend.hr.leave.repository.LeaveRequestRepository;

@Slf4j
@Service
@RequiredArgsConstructor
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final UserManagementMapper userMapper;
    private final EmployeeRepository employeeRepository;
    private final LeaveRequestRepository leaveRequestRepository;

    @Override
    @Transactional
    public UserResponse createUser(CreateUserRequest request) {
        log.info("Creating new user with email: {}", request.getEmail());

        if (userRepository.existsByEmail(request.getEmail().toLowerCase().trim())) {
            throw new BadRequestException("User already exists with email: " + request.getEmail());
        }

        User user = User.builder()
                .firstName(request.getFirstName().trim())
                .lastName(request.getLastName().trim())
                .email(request.getEmail().toLowerCase().trim())
                .phone(request.getPhone() != null ? request.getPhone().trim() : null)
                .password(passwordEncoder.encode(request.getPassword()))
                .role(request.getRole())
                .enabled(true)
                .build();

        User savedUser = userRepository.save(user);
        log.info("User created successfully with ID: {}", savedUser.getId());
        return userMapper.toResponse(savedUser);
    }

    @Override
    @Transactional(readOnly = true)
    public UserResponse getUserById(Long id) {
        log.info("Fetching user by ID: {}", id);
        User user = userRepository.findByIdAndIsDeletedFalse(id)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", id));
        return userMapper.toResponse(user);
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<UserResponse> getAllUsers(Pageable pageable) {
        log.info("Fetching all active users with pagination");
        Page<User> page = userRepository.findAll(UserSpecification.getSearchSpecification(null), pageable);
        List<UserResponse> mappedContent = userMapper.toResponseList(page.getContent());
        return PageResponse.from(page, mappedContent);
    }

    @Override
    @Transactional
    public UserResponse updateUser(Long id, UpdateUserRequest request) {
        log.info("Updating user with ID: {}", id);
        User user = userRepository.findByIdAndIsDeletedFalse(id)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", id));

        user.setFirstName(request.getFirstName().trim());
        user.setLastName(request.getLastName().trim());
        user.setPhone(request.getPhone() != null ? request.getPhone().trim() : null);
        user.setRole(request.getRole());

        User updatedUser = userRepository.save(user);
        log.info("User updated successfully with ID: {}", updatedUser.getId());
        return userMapper.toResponse(updatedUser);
    }

    @Override
    @Transactional
    public void deleteUser(Long id) {
        log.info("Deleting user and cleaning up linked HR data with ID: {}", id);
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", id));

        user.setDeleted(true);
        userRepository.save(user);

        // Also soft delete linked Employee and their LeaveRequests
        employeeRepository.findByUserIdAndIsDeletedFalse(id).ifPresent(emp -> {
            emp.setDeleted(true);
            employeeRepository.save(emp);

            leaveRequestRepository.findByEmployeeIdActive(emp.getId()).forEach(l -> {
                l.setDeleted(true);
                leaveRequestRepository.save(l);
            });
        });

        log.info("User and associated employee/leave data deleted successfully for ID: {}", id);
    }

    @Override
    @Transactional
    public UserResponse activateUser(Long id) {
        log.info("Activating user with ID: {}", id);
        User user = userRepository.findByIdAndIsDeletedFalse(id)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", id));

        user.setEnabled(true);
        User savedUser = userRepository.save(user);
        log.info("User activated successfully with ID: {}", id);
        return userMapper.toResponse(savedUser);
    }

    @Override
    @Transactional
    public UserResponse deactivateUser(Long id) {
        log.info("Deactivating user with ID: {}", id);
        User user = userRepository.findByIdAndIsDeletedFalse(id)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", id));

        user.setEnabled(false);
        User savedUser = userRepository.save(user);
        log.info("User deactivated successfully with ID: {}", id);
        return userMapper.toResponse(savedUser);
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<UserResponse> searchUsers(UserSearchCriteria criteria, Pageable pageable) {
        log.info("Searching users with criteria: {}", criteria);
        Page<User> page = userRepository.findAll(UserSpecification.getSearchSpecification(criteria), pageable);
        List<UserResponse> mappedContent = userMapper.toResponseList(page.getContent());
        return PageResponse.from(page, mappedContent);
    }
}


