package com.pm.gamelearn.service;

import com.pm.gamelearn.DTO.UpdateProfileRequestDTO;
import com.pm.gamelearn.DTO.UserProfileDTO;
import com.pm.gamelearn.model.User;
import com.pm.gamelearn.model.UserProfile;
import com.pm.gamelearn.repository.UserProfileRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UserProfileService {

    @Autowired
    private UserProfileRepository userProfileRepository;


    @Transactional
    public void createProfileForUser(User user, String fullName) {
        if (user.getUserProfile() == null) {
            UserProfile userProfile = new UserProfile();
            userProfile.setUser(user);

            if (fullName != null && !fullName.isBlank()) {
                String[] names = fullName.split(" ", 2);
                userProfile.setFirstname(names[0]);
                if (names.length > 1) {
                    userProfile.setLastname(names[1]);
                }
            }
            // JPA and @MapsId will handle setting the ID automatically on save
            userProfileRepository.save(userProfile);
        }
    }


    @Transactional(readOnly = true)
    public UserProfileDTO getProfile(User user) {
        UserProfile profile = user.getUserProfile();
        if (profile == null) {
            throw new RuntimeException("Profile not found for user: " + user.getEmail());
        }
        return mapToDTO(profile);
    }


    @Transactional
    public UserProfileDTO updateProfile(User user, UpdateProfileRequestDTO request) {
        UserProfile profile = user.getUserProfile();
        if (profile == null) {
            throw new RuntimeException("Profile not found for user: " + user.getEmail());
        }

        profile.setFirstname(request.getFirstname());
        profile.setLastname(request.getLastname());
        profile.setAge(request.getAge());
        profile.setStandard(request.getStandard());

        UserProfile updatedProfile = userProfileRepository.save(profile);
        return mapToDTO(updatedProfile);
    }


    private UserProfileDTO mapToDTO(UserProfile profile) {
        UserProfileDTO dto = new UserProfileDTO();
        dto.setFirstname(profile.getFirstname());
        dto.setLastname(profile.getLastname());
        dto.setAge(profile.getAge());
        dto.setStandard(profile.getStandard());
        dto.setEmail(profile.getUser().getEmail());
        return dto;
    }
}