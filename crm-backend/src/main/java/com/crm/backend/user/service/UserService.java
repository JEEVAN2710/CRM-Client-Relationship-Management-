package com.crm.backend.user.service;

import com.crm.backend.common.PageResponse;
import com.crm.backend.user.dto.CreateUserRequest;
import com.crm.backend.user.dto.UpdateUserRequest;
import com.crm.backend.user.dto.UserResponse;
import com.crm.backend.user.dto.UserSearchCriteria;
import org.springframework.data.domain.Pageable;

public interface UserService {

    UserResponse createUser(CreateUserRequest request);

    UserResponse getUserById(Long id);

    PageResponse<UserResponse> getAllUsers(Pageable pageable);

    UserResponse updateUser(Long id, UpdateUserRequest request);

    void deleteUser(Long id);

    UserResponse activateUser(Long id);

    UserResponse deactivateUser(Long id);

    PageResponse<UserResponse> searchUsers(UserSearchCriteria criteria, Pageable pageable);
}


