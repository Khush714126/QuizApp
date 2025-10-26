package com.pm.gamelearn.service;

import com.pm.gamelearn.DTO.LoginRequestDTO;
import com.pm.gamelearn.DTO.RegisterRequestDTO;
import com.pm.gamelearn.model.User;
import com.pm.gamelearn.repository.UserRepository;
import com.pm.gamelearn.util.JwtUtil;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.Optional;
import java.util.Random;
import java.util.Set;

@Service
public class AuthService {

    private final UserService userService;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final Set<String> blacklistedTokens = new HashSet<>();
    private final UserRepository userRepository;
    private final EmailService emailService;
    private final UserProfileService userProfileService; // 1. Inject UserProfileService

    public AuthService(UserService userService, PasswordEncoder passwordEncoder, JwtUtil jwtUtil,
                       UserRepository userRepository, EmailService emailService,
                       UserProfileService userProfileService) { // 2. Add to constructor
        this.userService = userService;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
        this.userRepository = userRepository;
        this.emailService = emailService;
        this.userProfileService = userProfileService;
    }

    public Optional<String> authenticate(LoginRequestDTO loginRequestDTO) {
        Optional<User> userOpt = userService.findByEmail(loginRequestDTO.getEmail())
                .filter(u -> passwordEncoder.matches(loginRequestDTO.getPassword(), u.getPassword()));

        if (userOpt.isEmpty()) {
            return Optional.empty(); // invalid email/password
        }

        User user = userOpt.get();

        if (!user.isEmailVerified()) {
            throw new RuntimeException("Please verify your email before logging in");
        }

        return Optional.of(jwtUtil.generateToken(user.getEmail(), user.getRole(), "LOCAL"));
    }

    public void register(RegisterRequestDTO request) {
        if (userRepository.findByEmail(request.getEmail()).isPresent()) {
            throw new RuntimeException("User with this email already exists");
        }

        User user = new User();
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole("USER");
        String otp = String.format("%06d", new Random().nextInt(999999));
        user.setVerificationCode(passwordEncoder.encode(otp));
        user.setVerificationExpiry(LocalDateTime.now().plusMinutes(10));
        user.setEmailVerified(false);
        userRepository.save(user);

        emailService.sendVerificationEmail(user.getEmail(), otp);
    }

    public boolean logout(String token) {
        if (jwtUtil.validateToken(token)) {
            blacklistedTokens.add(token);
            return true;
        }
        return false;
    }

    @Transactional // 3. Use @Transactional to ensure both operations succeed or fail together
    public void verifyEmail(String email, String otp) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (user.getVerificationExpiry().isBefore(LocalDateTime.now())) {
            throw new RuntimeException("OTP expired");
        }

        if (!passwordEncoder.matches(otp, user.getVerificationCode())) {
            throw new RuntimeException("Invalid OTP");
        }

        user.setEmailVerified(true);
        user.setVerificationCode(null);
        user.setVerificationExpiry(null);
        userRepository.save(user);

        // 4. ADD THIS LOGIC
        // This will now create the profile after the email is successfully verified.
        // It uses the part of the email before the "@" as a default first name.
        String nameFromEmail = user.getEmail().split("@")[0];
        userProfileService.createProfileForUser(user, nameFromEmail);
    }

    public boolean isTokenBlacklisted(String token) {
        return blacklistedTokens.contains(token);
    }
}
