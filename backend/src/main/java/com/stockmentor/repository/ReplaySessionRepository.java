package com.stockmentor.repository;

import com.stockmentor.model.ReplaySession;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface ReplaySessionRepository extends JpaRepository<ReplaySession, Long> {
    Optional<ReplaySession> findByUserIdAndActive(Long userId, boolean active);
    List<ReplaySession> findByUserId(Long userId);
}
