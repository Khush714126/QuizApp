package com.pm.gamelearn.security;

import com.pm.gamelearn.model.User;
import com.pm.gamelearn.repository.UserRepository;
import com.pm.gamelearn.service.UserProfileService; // 1. Import UserProfileService
import com.pm.gamelearn.util.JwtUtil;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.io.IOException;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.Optional;
import java.util.UUID;

@Component
public class GoogleLoginSuccessHandler implements AuthenticationSuccessHandler {

    private final JwtUtil jwtUtil;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final UserProfileService userProfileService; // 2. Inject UserProfileService

    @Value("${app.frontend.url}")
    private String frontendUrl;

    public GoogleLoginSuccessHandler(JwtUtil jwtUtil, UserRepository userRepository,
                                     PasswordEncoder passwordEncoder, UserProfileService userProfileService) { // 3. Add to constructor
        this.jwtUtil = jwtUtil;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.userProfileService = userProfileService;
    }

    @Override
    @Transactional // 4. Add Transactional annotation for data consistency
    public void onAuthenticationSuccess(HttpServletRequest request,
                                        HttpServletResponse response,
                                        Authentication authentication) throws IOException, ServletException {

        OAuth2User oAuth2User = (OAuth2User) authentication.getPrincipal();
        String email = oAuth2User.getAttribute("email");
        String name = oAuth2User.getAttribute("name");


        User user = userRepository.findByEmail(email).orElseGet(() -> {
            User newUser = new User();
            newUser.setEmail(email);

            newUser.setRole("USER");
            newUser.setEmailVerified(true);

            String randomPassword = UUID.randomUUID().toString();
            newUser.setPassword(passwordEncoder.encode(randomPassword));
            return userRepository.save(newUser);
        });


        userProfileService.createProfileForUser(user, name);


        String jwt = jwtUtil.generateToken(user.getEmail(), user.getRole(), "GOOGLE");


        String redirectUrl = frontendUrl + "/auth/success?token=" + URLEncoder.encode(jwt, StandardCharsets.UTF_8);
        response.sendRedirect(redirectUrl);
    }
}

