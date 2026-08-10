package com.crm.backend.auth.service;

import com.crm.backend.auth.dto.AuthenticationResponse;
import com.crm.backend.auth.dto.LoginRequest;
import com.crm.backend.auth.dto.RegisterRequest;
import com.crm.backend.auth.dto.UpdateProfileRequest;
import com.crm.backend.auth.dto.UserDto;

public interface AuthService {

    AuthenticationResponse register(RegisterRequest request);

    AuthenticationResponse login(LoginRequest request);

    UserDto updateProfile(String userEmail, UpdateProfileRequest request);
}


