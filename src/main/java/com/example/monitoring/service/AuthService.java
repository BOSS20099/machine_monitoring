package com.example.monitoring.service;

import com.example.monitoring.dto.LoginDTO;
import com.example.monitoring.dto.RegisterDTO;
import com.example.monitoring.dto.UpdateProfileDTO;
import com.example.monitoring.dto.UserResponseDTO;
import com.example.monitoring.model.User;

public interface AuthService {
    UserResponseDTO register(RegisterDTO registerDTO);
    UserResponseDTO login(LoginDTO loginDTO);
    UserResponseDTO getUserById(Long id);
    boolean validateUser(String email, String password);
    UserResponseDTO updateUserProfile(Long userId, UpdateProfileDTO updateProfileDTO);
    void deleteUser(Long userId);
}
