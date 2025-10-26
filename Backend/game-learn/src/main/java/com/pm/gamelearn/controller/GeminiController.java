package com.pm.gamelearn.controller;

import com.pm.gamelearn.DTO.PromptRequest;
import com.pm.gamelearn.service.GeminiService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/gemini")
public class GeminiController {

    private final GeminiService geminiService;

    @Autowired
    public GeminiController(GeminiService geminiService) {
        this.geminiService = geminiService;
    }


    @PostMapping("/chat")
    public String chatWithGemini(@RequestBody PromptRequest request) {
        return geminiService.chat(request.getPrompt());
    }
}
