package com.example.backend.controller;

import com.example.backend.entity.User;
import com.example.backend.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @GetMapping("/me")
    public ResponseEntity<User> getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String email = authentication.getName();
        return ResponseEntity.ok(userService.getUserByEmail(email));
    }

    private final com.example.backend.service.FileStorageService fileStorageService;

    // ... existing endpoint ...

    @PutMapping("/me")
    public ResponseEntity<User> updateCurrentUser(@RequestBody Map<String, Object> updates) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String email = authentication.getName();
        return ResponseEntity.ok(userService.updateUser(email, updates));
    }

    @PostMapping("/me/avatar")
    public ResponseEntity<User> uploadAvatar(
            @RequestParam("file") org.springframework.web.multipart.MultipartFile file) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String email = authentication.getName();

        String fileName = fileStorageService.storeFile(file);

        // Build URL (assuming local dev environment for simplicity)
        String fileUrl = "http://localhost:8080/uploads/" + fileName;

        java.util.Map<String, Object> updates = new java.util.HashMap<>();
        updates.put("avatarUrl", fileUrl);

        return ResponseEntity.ok(userService.updateUser(email, updates));
    }
}
