package com.pm.gamelearn.repository;

import com.pm.gamelearn.model.Questions;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;


import java.util.UUID;
@Repository
public interface QuestionRepository extends JpaRepository<Questions, UUID> {
}
