package com.pm.gamelearn.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.util.UUID;

@Entity
@Getter
@Setter
public class UserProfile {


    @Id
    private UUID id;

    @OneToOne
    @MapsId
    @JoinColumn(name="user_id")
    private User user;

    private String firstname;
    private String lastname;
    private Integer age;
    private Integer standard;

    @OneToOne(mappedBy = "userProfile", cascade = CascadeType.ALL, fetch = FetchType.LAZY, orphanRemoval = true)
    private UserQuestionData userQuestionData;

    public void setUserQuestionData(UserQuestionData userQuestionData) {
        if (userQuestionData == null) {
            if (this.userQuestionData != null) {
                this.userQuestionData.setUserProfile(null);
            }
        } else {
            userQuestionData.setUserProfile(this);
        }
        this.userQuestionData = userQuestionData;
    }



}
