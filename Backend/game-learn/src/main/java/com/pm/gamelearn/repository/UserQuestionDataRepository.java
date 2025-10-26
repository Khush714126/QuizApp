package com.pm.gamelearn.repository;

import com.pm.gamelearn.DTO.LeaderboardDTO;
import com.pm.gamelearn.model.UserQuestionData;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import org.springframework.data.domain.Pageable;
import java.util.List;
import java.util.UUID;
@Repository
public interface UserQuestionDataRepository extends JpaRepository<UserQuestionData, UUID> {
    @Query("SELECT new com.pm.gamelearn.DTO.LeaderboardDTO(up.firstname, up.lastname, uqd.xp) " +
            "FROM UserQuestionData uqd JOIN uqd.userProfile up " +
            "WHERE up.firstname IS NOT NULL AND uqd.xp > 0 " +
            "ORDER BY uqd.xp DESC")
    List<LeaderboardDTO> findTopUsersByXp(Pageable pageable);
}
