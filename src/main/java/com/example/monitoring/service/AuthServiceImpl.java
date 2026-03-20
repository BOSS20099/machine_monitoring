package com.example.monitoring.service;

import com.example.monitoring.dto.LoginDTO;
import com.example.monitoring.dto.RegisterDTO;
import com.example.monitoring.dto.UpdateProfileDTO;
import com.example.monitoring.dto.UserResponseDTO;
import com.example.monitoring.model.User;
import com.example.monitoring.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class AuthServiceImpl implements AuthService {
    
    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private PasswordEncoder passwordEncoder;
    
    @Override
    public UserResponseDTO register(RegisterDTO registerDTO) {
        // Vérifier si l'email existe déjà
        if (userRepository.existsByEmail(registerDTO.getEmail())) {
            throw new IllegalArgumentException("Un utilisateur avec cet email existe déjà");
        }
        
        // Vérifier si le username existe déjà
        if (userRepository.existsByUsername(registerDTO.getUsername())) {
            throw new IllegalArgumentException("Ce nom d'utilisateur est déjà pris");
        }
        
        // Créer un nouvel utilisateur
        User user = new User();
        user.setEmail(registerDTO.getEmail());
        user.setUsername(registerDTO.getUsername());
        user.setPassword(passwordEncoder.encode(registerDTO.getPassword()));
        user.setFirstName(registerDTO.getFirstName());
        user.setLastName(registerDTO.getLastName());
        user.setActive(true);
        
        User savedUser = userRepository.save(user);
        return convertToResponseDTO(savedUser);
    }
    
    @Override
    public UserResponseDTO login(LoginDTO loginDTO) {
        User user = userRepository.findByEmail(loginDTO.getEmail())
            .orElseThrow(() -> new IllegalArgumentException("Email ou mot de passe incorrect"));
        
        if (!user.getActive()) {
            throw new IllegalArgumentException("Ce compte est désactivé");
        }
        
        if (!passwordEncoder.matches(loginDTO.getPassword(), user.getPassword())) {
            throw new IllegalArgumentException("Email ou mot de passe incorrect");
        }
        
        return convertToResponseDTO(user);
    }
    
    @Override
    public UserResponseDTO getUserById(Long id) {
        User user = userRepository.findById(id)
            .orElseThrow(() -> new IllegalArgumentException("Utilisateur non trouvé"));
        return convertToResponseDTO(user);
    }
    
    @Override
    public boolean validateUser(String email, String password) {
        User user = userRepository.findByEmail(email).orElse(null);
        if (user == null || !user.getActive()) {
            return false;
        }
        return passwordEncoder.matches(password, user.getPassword());
    }
    
    @Override
    public UserResponseDTO updateUserProfile(Long userId, UpdateProfileDTO updateProfileDTO) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new IllegalArgumentException("Utilisateur non trouvé"));
        
        // Vérifier si le nouvel email existe déjà (sauf pour le même utilisateur)
        if (!user.getEmail().equals(updateProfileDTO.getEmail()) && 
            userRepository.existsByEmail(updateProfileDTO.getEmail())) {
            throw new IllegalArgumentException("Cet email est déjà utilisé par un autre compte");
        }
        
        // Mettre à jour les champs
        user.setFirstName(updateProfileDTO.getFirstName());
        user.setLastName(updateProfileDTO.getLastName());
        user.setEmail(updateProfileDTO.getEmail());
        
        User updatedUser = userRepository.save(user);
        return convertToResponseDTO(updatedUser);
    }
    
    @Override
    public void deleteUser(Long userId) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new IllegalArgumentException("Utilisateur non trouvé"));
        userRepository.delete(user);
    }
    
    private UserResponseDTO convertToResponseDTO(User user) {
        UserResponseDTO dto = new UserResponseDTO();
        dto.setId(user.getId());
        dto.setEmail(user.getEmail());
        dto.setUsername(user.getUsername());
        dto.setFirstName(user.getFirstName());
        dto.setLastName(user.getLastName());
        dto.setActive(user.getActive());
        dto.setCreatedAt(user.getCreatedAt());
        return dto;
    }
}
