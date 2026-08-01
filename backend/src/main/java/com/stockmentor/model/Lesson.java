package com.stockmentor.model;

import jakarta.persistence.*;

@Entity
@Table(name = "lessons")
public class Lesson {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    @Lob
    @Column(nullable = false)
    private String content;

    @Column(nullable = false)
    private String level; // BEGINNER, INTERMEDIATE, ADVANCED

    private String category; // e.g. "Basics", "Technical Analysis", "Fundamental Analysis", "Portfolio Management"

    private int estimatedTime; // in minutes

    public Lesson() {}

    public Lesson(String title, String content, String level, String category, int estimatedTime) {
        this.title = title;
        this.content = content;
        this.level = level;
        this.category = category;
        this.estimatedTime = estimatedTime;
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getContent() { return content; }
    public void setContent(String content) { this.content = content; }

    public String getLevel() { return level; }
    public void setLevel(String level) { this.level = level; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public int getEstimatedTime() { return estimatedTime; }
    public void setEstimatedTime(int estimatedTime) { this.estimatedTime = estimatedTime; }
}
