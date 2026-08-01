package com.stockmentor.model;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "watchlist", uniqueConstraints = {
    @UniqueConstraint(columnNames = {"user_id", "symbol"})
})
public class WatchlistItem {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(nullable = false)
    private String symbol;

    @Column(precision = 19, scale = 2)
    private BigDecimal alertPrice; // Threshold alert price

    public WatchlistItem() {}

    public WatchlistItem(Long userId, String symbol) {
        this.userId = userId;
        this.symbol = symbol;
    }

    public WatchlistItem(Long userId, String symbol, BigDecimal alertPrice) {
        this.userId = userId;
        this.symbol = symbol;
        this.alertPrice = alertPrice;
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public String getSymbol() { return symbol; }
    public void setSymbol(String symbol) { this.symbol = symbol; }

    public BigDecimal getAlertPrice() { return alertPrice; }
    public void setAlertPrice(BigDecimal alertPrice) { this.alertPrice = alertPrice; }
}
