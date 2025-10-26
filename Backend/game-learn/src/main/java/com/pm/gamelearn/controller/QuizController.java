// File: src/main/java/com/pm/gamelearn/controller/QuizController.java
package com.pm.gamelearn.controller;

import com.pm.gamelearn.DTO.UpdateXpRequestDTO;
import com.pm.gamelearn.model.Questions;
import com.pm.gamelearn.model.User;
import com.pm.gamelearn.model.UserProfile;
import com.pm.gamelearn.repository.UserProfileRepository;
import com.pm.gamelearn.service.QuizService;
import com.pm.gamelearn.service.UserService; // --- IMPORT UserService ---
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/quiz")
public class QuizController {

    private final QuizService quizService;
    private final UserService userService;

    private final UserProfileRepository userProfileRepository;


    public QuizController(QuizService quizService, UserService userService, UserProfileRepository userProfileRepository) {
        this.quizService = quizService;
        this.userService = userService;
        this.userProfileRepository = userProfileRepository;
    }


    private User getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new RuntimeException("User is not authenticated");
        }
        String currentPrincipalName = authentication.getName();
        return userService.findByEmail(currentPrincipalName)
                .orElseThrow(() -> new RuntimeException("Authenticated user not found in database: " + currentPrincipalName));
    }

    @GetMapping("/generate")
    public ResponseEntity<?> generateQuestions(
            @RequestParam String difficulty,
            @RequestParam(defaultValue = "5") int count,
            @RequestParam String subject
    ) {
        try {

            User currentUser = getCurrentUser();
            UserProfile userProfile = currentUser.getUserProfile();

            if (userProfile == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body("User profile not found. Please create your profile first.");
            }

            Integer standard = userProfile.getStandard();
            if (standard == null) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body("Standard for profile not found. Please update your profile.");
            }

            List<Questions> questions = quizService.generateAndSaveQuestions(subject, difficulty, count, standard);
            return ResponseEntity.ok(questions);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("An error occurred: " + e.getMessage());
        }
    }

    @PostMapping("/xp")
    public ResponseEntity<?> updateUserXp(@RequestBody UpdateXpRequestDTO updateXpRequest) {
        try {
            User currentUser = getCurrentUser();
            quizService.updateUserXp(currentUser.getEmail(), updateXpRequest);
            return ResponseEntity.ok().body("XP updated successfully.");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Error updating XP: " + e.getMessage());
        }
    }
}