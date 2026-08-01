package com.stockmentor.model;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "challenges")
public class Challenge {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "challenge_date", nullable = false, unique = true)
    private LocalDate date;

    @Lob
    @Column(nullable = false)
    private String scenarioText;

    @Column(precision = 19, scale = 2)
    private BigDecimal budget;

    @Column(nullable = false)
    private String optionA;

    @Column(nullable = false)
    private String optionB;

    @Lob
    @Column(nullable = false)
    private String explanation;

    private int rewardXp = 100;

    public Challenge() {}

    public Challenge(LocalDate date, String scenarioText, BigDecimal budget, String optionA, String optionB, String explanation, int rewardXp) {
        this.date = date;
        this.scenarioText = scenarioText;
        this.budget = budget;
        this.optionA = optionA;
        this.optionB = optionB;
        this.explanation = explanation;
        this.rewardXp = rewardXp;
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public LocalDate getDate() { return date; }
    public void setDate(LocalDate date) { this.date = date; }

    public String getScenarioText() { return scenarioText; }
    public void setScenarioText(String scenarioText) { this.scenarioText = scenarioText; }

    public BigDecimal getBudget() { return budget; }
    public void setBudget(BigDecimal budget) { this.budget = budget; }

    public String getOptionA() { return optionA; }
    public void setOptionA(String optionA) { this.optionA = optionA; }

    public String getOptionB() { return optionB; }
    public void setOptionB(String optionB) { this.optionB = optionB; }

    public String getExplanation() { return explanation; }
    public void setExplanation(String explanation) { this.explanation = explanation; }

    public int getRewardXp() { return rewardXp; }
    public void setRewardXp(int rewardXp) { this.rewardXp = rewardXp; }
}
