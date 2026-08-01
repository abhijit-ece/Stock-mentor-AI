package com.stockmentor.model;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "challenge_submissions", uniqueConstraints = {
    @UniqueConstraint(columnNames = {"user_id", "challenge_id"})
})
public class Submission {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "challenge_id", nullable = false)
    private Long challengeId;

    @Column(nullable = false)
    private String choice; // A or B

    @Lob
    private String rationale;

    private int xpEarned;

    private LocalDate submittedAt;

    public Submission() {}

    public Submission(Long userId, Long challengeId, String choice, String rationale, int xpEarned, LocalDate submittedAt) {
        this.userId = userId;
        this.challengeId = challengeId;
        this.choice = choice;
        this.rationale = rationale;
        this.xpEarned = xpEarned;
        this.submittedAt = submittedAt;
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public Long getChallengeId() { return challengeId; }
    public void setChallengeId(Long challengeId) { this.challengeId = challengeId; }

    public String getChoice() { return choice; }
    public void setChoice(String choice) { this.choice = choice; }

    public String getRationale() { return rationale; }
    public void setRationale(String rationale) { this.rationale = rationale; }

    public int getXpEarned() { return xpEarned; }
    public void setXpEarned(int xpEarned) { this.xpEarned = xpEarned; }

    public LocalDate getSubmittedAt() { return submittedAt; }
    public void setSubmittedAt(LocalDate submittedAt) { this.submittedAt = submittedAt; }
}
