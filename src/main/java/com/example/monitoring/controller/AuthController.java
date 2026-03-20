package com.example.monitoring.controller;

import com.example.monitoring.dto.LoginDTO;
import com.example.monitoring.dto.RegisterDTO;
import com.example.monitoring.dto.UpdateProfileDTO;
import com.example.monitoring.dto.UserResponseDTO;
import com.example.monitoring.service.AuthService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*", maxAge = 3600)
public class AuthController {
    
    @Autowired
    private AuthService authService;
    
    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody RegisterDTO registerDTO) {
        try {
            if (registerDTO.getEmail() == null || registerDTO.getEmail().isEmpty()) {
                return ResponseEntity.badRequest()
                    .body(new ErrorResponse("L'email est requis"));
            }
            if (registerDTO.getUsername() == null || registerDTO.getUsername().isEmpty()) {
                return ResponseEntity.badRequest()
                    .body(new ErrorResponse("Le nom d'utilisateur est requis"));
            }
            if (registerDTO.getPassword() == null || registerDTO.getPassword().length() < 6) {
                return ResponseEntity.badRequest()
                    .body(new ErrorResponse("Le mot de passe doit contenir au moins 6 caractères"));
            }
            if (registerDTO.getFirstName() == null || registerDTO.getFirstName().isEmpty()) {
                return ResponseEntity.badRequest()
                    .body(new ErrorResponse("Le prénom est requis"));
            }
            if (registerDTO.getLastName() == null || registerDTO.getLastName().isEmpty()) {
                return ResponseEntity.badRequest()
                    .body(new ErrorResponse("Le nom est requis"));
            }
            
            UserResponseDTO userDTO = authService.register(registerDTO);
            return ResponseEntity.status(HttpStatus.CREATED).body(userDTO);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest()
                .body(new ErrorResponse(e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(new ErrorResponse("Erreur lors de l'inscription: " + e.getMessage()));
        }
    }
    
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginDTO loginDTO) {
        try {
            if (loginDTO.getEmail() == null || loginDTO.getEmail().isEmpty()) {
                return ResponseEntity.badRequest()
                    .body(new ErrorResponse("L'email est requis"));
            }
            if (loginDTO.getPassword() == null || loginDTO.getPassword().isEmpty()) {
                return ResponseEntity.badRequest()
                    .body(new ErrorResponse("Le mot de passe est requis"));
            }
            
            UserResponseDTO userDTO = authService.login(loginDTO);
            return ResponseEntity.ok(userDTO);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(new ErrorResponse(e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(new ErrorResponse("Erreur lors de la connexion: " + e.getMessage()));
        }
    }
    
    @GetMapping("/user/{id}")
    public ResponseEntity<?> getUserById(@PathVariable Long id) {
        try {
            UserResponseDTO userDTO = authService.getUserById(id);
            return ResponseEntity.ok(userDTO);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(new ErrorResponse(e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(new ErrorResponse("Erreur: " + e.getMessage()));
        }
    }
    
    @PutMapping("/user/{id}")
    public ResponseEntity<?> updateProfile(@PathVariable Long id, @RequestBody UpdateProfileDTO updateProfileDTO) {
        try {
            if (updateProfileDTO.getFirstName() == null || updateProfileDTO.getFirstName().isEmpty()) {
                return ResponseEntity.badRequest()
                    .body(new ErrorResponse("Le prénom est requis"));
            }
            if (updateProfileDTO.getLastName() == null || updateProfileDTO.getLastName().isEmpty()) {
                return ResponseEntity.badRequest()
                    .body(new ErrorResponse("Le nom est requis"));
            }
            if (updateProfileDTO.getEmail() == null || updateProfileDTO.getEmail().isEmpty()) {
                return ResponseEntity.badRequest()
                    .body(new ErrorResponse("L'email est requis"));
            }
            
            UserResponseDTO userDTO = authService.updateUserProfile(id, updateProfileDTO);
            return ResponseEntity.ok(userDTO);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest()
                .body(new ErrorResponse(e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(new ErrorResponse("Erreur lors de la mise à jour: " + e.getMessage()));
        }
    }
    
    @DeleteMapping("/user/{id}")
    public ResponseEntity<?> deleteUser(@PathVariable Long id) {
        try {
            authService.deleteUser(id);
            return ResponseEntity.ok(new SuccessResponse("Compte supprimé avec succès"));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(new ErrorResponse(e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(new ErrorResponse("Erreur lors de la suppression: " + e.getMessage()));
        }
    }
    
    // Classe interne pour les réponses d'erreur
    static class ErrorResponse {
        public String message;
        
        public ErrorResponse(String message) {
            this.message = message;
        }
        
        public String getMessage() {
            return message;
        }
        
        public void setMessage(String message) {
            this.message = message;
        }
    }
    
    // Classe interne pour les réponses de succès
    static class SuccessResponse {
        public String message;
        
        public SuccessResponse(String message) {
            this.message = message;
        }
        
        public String getMessage() {
            return message;
        }
        
        public void setMessage(String message) {
            this.message = message;
        }
    }
}
