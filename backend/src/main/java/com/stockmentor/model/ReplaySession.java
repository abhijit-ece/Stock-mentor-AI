package com.stockmentor.model;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "replay_sessions")
public class ReplaySession {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    private LocalDate startDate;

    @Column(name = "curr_date")
    private LocalDate currentDate;

    @Column(precision = 19, scale = 2)
    private BigDecimal cash;

    @Lob
    private String holdingsState; // JSON structure representing holdings specific to this session

    private boolean active;

    public ReplaySession() {}

    public ReplaySession(Long userId, LocalDate startDate, LocalDate currentDate, BigDecimal cash, String holdingsState, boolean active) {
        this.userId = userId;
        this.startDate = startDate;
        this.currentDate = currentDate;
        this.cash = cash;
        this.holdingsState = holdingsState;
        this.active = active;
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public LocalDate getStartDate() { return startDate; }
    public void setStartDate(LocalDate startDate) { this.startDate = startDate; }

    public LocalDate getCurrentDate() { return currentDate; }
    public void setCurrentDate(LocalDate currentDate) { this.currentDate = currentDate; }

    public BigDecimal getCash() { return cash; }
    public void setCash(BigDecimal cash) { this.cash = cash; }

    public String getHoldingsState() { return holdingsState; }
    public void setHoldingsState(String holdingsState) { this.holdingsState = holdingsState; }

    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
}
