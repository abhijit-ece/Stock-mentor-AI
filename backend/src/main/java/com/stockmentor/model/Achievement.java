package com.stockmentor.model;

import jakarta.persistence.*;

@Entity
@Table(name = "achievements")
public class Achievement {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "achievement_key", unique = true, nullable = false)
    private String key; // e.g. "FIRST_TRADE", "FIRST_PROFIT", "DIVERSIFIED"

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private String description;

    private String badge; // Badge name or SVG identifier

    private int xpReward;

    public Achievement() {}

    public Achievement(String key, String name, String description, String badge, int xpReward) {
        this.key = key;
        this.name = name;
        this.description = description;
        this.badge = badge;
        this.xpReward = xpReward;
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getKey() { return key; }
    public void setKey(String key) { this.key = key; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getBadge() { return badge; }
    public void setBadge(String badge) { this.badge = badge; }

    public int getXpReward() { return xpReward; }
    public void setXpReward(int xpReward) { this.xpReward = xpReward; }
}
