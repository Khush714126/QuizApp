package com.pm.gamelearn.controller;

import com.pm.gamelearn.DTO.UpdateProfileRequestDTO;
import com.pm.gamelearn.DTO.UserProfileDTO;
import com.pm.gamelearn.model.User;
import com.pm.gamelearn.service.UserProfileService;
import com.pm.gamelearn.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/profile")
public class UserProfileController {

    @Autowired
    private UserProfileService userProfileService;

    @Autowired
    private UserService userService;

    @GetMapping("/me")
    public ResponseEntity<UserProfileDTO> getCurrentUserProfile() {
        User currentUser = getCurrentUser();
        UserProfileDTO profileDTO = userProfileService.getProfile(currentUser);
        return ResponseEntity.ok(profileDTO);
    }

    @PutMapping("/me")
    public ResponseEntity<UserProfileDTO> updateCurrentUserProfile(@RequestBody UpdateProfileRequestDTO request) {
        User currentUser = getCurrentUser();
        UserProfileDTO updatedProfile = userProfileService.updateProfile(currentUser, request);
        return ResponseEntity.ok(updatedProfile);
    }


    private User getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String currentPrincipalName = authentication.getName();
        return userService.findByEmail(currentPrincipalName)
                .orElseThrow(() -> new RuntimeException("Authenticated user not found"));
    }
}