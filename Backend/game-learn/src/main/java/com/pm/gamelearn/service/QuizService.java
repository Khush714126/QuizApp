// File: src/main/java/com/pm/gamelearn/service/QuizService.java
package com.pm.gamelearn.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.pm.gamelearn.DTO.UpdateXpRequestDTO;
import com.pm.gamelearn.model.Questions;
import com.pm.gamelearn.model.User;
import com.pm.gamelearn.model.UserProfile;
import com.pm.gamelearn.model.UserQuestionData;
import com.pm.gamelearn.repository.QuestionRepository;
import com.pm.gamelearn.repository.UserRepository;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;

@Service
public class QuizService {

    private final QuestionRepository questionRepository;
    private final GeminiService geminiService;
    private final UserRepository userRepository;


    public QuizService(QuestionRepository questionRepository, GeminiService geminiService, UserRepository userRepository) {
        this.questionRepository = questionRepository;
        this.geminiService = geminiService;
        this.userRepository = userRepository;
    }

    public List<Questions> generateAndSaveQuestions(String subject, String difficulty, int count, int standard) {

        String prompt = String.format(
                "Generate exactly %d multiple choice questions for %d standard %s subject at difficulty level \"%s\". " +
                        "Respond ONLY with valid JSON array in this exact format: " +
                        "[{\"question\":\"...\",\"options\":[\"...\",\"...\",\"...\",\"...\"],\"answer\":\"...\"}]. " +
                        "Do not include any text before or after the JSON.",
                count, standard,subject, difficulty
        );

        String aiResponse = geminiService.chat(prompt);

        String jsonOnly = aiResponse
                .replaceAll("^[^{\\[]*", "")
                .replaceAll("[^}\\]]*$", "");

        ObjectMapper mapper = new ObjectMapper();
        List<Questions> savedQuestions = new ArrayList<>();

        try {
            JsonNode root = mapper.readTree(jsonOnly);
            if (!root.isArray()) {
                throw new RuntimeException("AI response is not a JSON array");
            }
            List<Questions> questions = mapper.convertValue(root, new TypeReference<List<Questions>>() {});
            for (Questions q : questions) {
                q.setDifficulty(difficulty);
            }
            savedQuestions = questionRepository.saveAll(questions);
        } catch (IOException e) {
            throw new RuntimeException("Failed to parse AI response: " + jsonOnly, e);
        }
        return savedQuestions;
    }


    @Transactional
    public void updateUserXp(String userEmail, UpdateXpRequestDTO requestDTO) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new UsernameNotFoundException("User not found with email: " + userEmail));

        UserProfile userProfile = user.getUserProfile();
        if (userProfile == null) {
            throw new IllegalStateException("User profile not found for user: " + userEmail);
        }

        UserQuestionData questionData = userProfile.getUserQuestionData();
        if (questionData == null) {
            questionData = new UserQuestionData();
            userProfile.setUserQuestionData(questionData);
        }


        int newTotalXp = questionData.getXp() + requestDTO.getXp();
        questionData.setXp(newTotalXp);
        questionData.setLastDifficulty(requestDTO.getDifficulty());
        questionData.setCompleted(requestDTO.isCompleted());


        userRepository.save(user);
    }
}