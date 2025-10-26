
package com.pm.gamelearn.service;

import com.pm.gamelearn.DTO.LeaderboardDTO;
import com.pm.gamelearn.repository.UserQuestionDataRepository;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class LeaderboardService {

    private final UserQuestionDataRepository userQuestionDataRepository;

    public LeaderboardService(UserQuestionDataRepository userQuestionDataRepository) {
        this.userQuestionDataRepository = userQuestionDataRepository;
    }

    @Transactional(readOnly = true)
    public List<LeaderboardDTO> getLeaderboard() {
        List<LeaderboardDTO> topUsers = userQuestionDataRepository.findTopUsersByXp(PageRequest.of(0, 100));

        long rank = 1;
        for (LeaderboardDTO user : topUsers) {
            user.setRank(rank++);
        }

        return topUsers;
    }
}