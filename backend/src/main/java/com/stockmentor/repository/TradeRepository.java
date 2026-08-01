package com.stockmentor.repository;

import com.stockmentor.model.Trade;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface TradeRepository extends JpaRepository<Trade, Long> {
    List<Trade> findByUserIdOrderByTimestampDesc(Long userId);
    List<Trade> findByUserId(Long userId);
}
