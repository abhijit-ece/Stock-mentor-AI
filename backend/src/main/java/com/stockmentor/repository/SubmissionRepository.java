package com.stockmentor.repository;

import com.stockmentor.model.Submission;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface SubmissionRepository extends JpaRepository<Submission, Long> {
    Optional<Submission> findByUserIdAndChallengeId(Long userId, Long challengeId);
    List<Submission> findByUserId(Long userId);
}
