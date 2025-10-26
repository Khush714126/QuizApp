package com.pm.gamelearn.model;

import jakarta.persistence.*;
import java.util.UUID;

@Entity
public class UserQuestionData {

    @Id
    private UUID id;

    @OneToOne
    @MapsId
    @JoinColumn(name = "user_profile_id")
    private UserProfile userProfile;

    private Integer xp = 0; // Default XP to 0

    private String lastDifficulty;

    private boolean completed;


    public UserQuestionData() {
    }


    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }

    public UserProfile getUserProfile() {
        return userProfile;
    }

    public void setUserProfile(UserProfile userProfile) {
        this.userProfile = userProfile;
    }

    public Integer getXp() {
        return xp;
    }

    public void setXp(Integer xp) {
        this.xp = xp;
    }

    public String getLastDifficulty() {
        return lastDifficulty;
    }

    public void setLastDifficulty(String lastDifficulty) {
        this.lastDifficulty = lastDifficulty;
    }

    public boolean isCompleted() {
        return completed;
    }

    public void setCompleted(boolean completed) {
        this.completed = completed;
    }
}