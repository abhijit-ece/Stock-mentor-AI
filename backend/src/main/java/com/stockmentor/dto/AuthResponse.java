package com.stockmentor.dto;

import java.math.BigDecimal;

public class AuthResponse {
    private String token;
    private String username;
    private String email;
    private String role;
    private String avatar;
    private int xp;
    private int streak;
    private BigDecimal virtualCash;
    private String certificates;
    private boolean emailVerified;

    public AuthResponse() {}

    public AuthResponse(String token, String username, String email, String role, String avatar, int xp, int streak, BigDecimal virtualCash, String certificates, boolean emailVerified) {
        this.token = token;
        this.username = username;
        this.email = email;
        this.role = role;
        this.avatar = avatar;
        this.xp = xp;
        this.streak = streak;
        this.virtualCash = virtualCash;
        this.certificates = certificates;
        this.emailVerified = emailVerified;
    }

    // Getters and Setters
    public String getToken() { return token; }
    public void setToken(String token) { this.token = token; }

    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }

    public String getAvatar() { return avatar; }
    public void setAvatar(String avatar) { this.avatar = avatar; }

    public int getXp() { return xp; }
    public void setXp(int xp) { this.xp = xp; }

    public int getStreak() { return streak; }
    public void setStreak(int streak) { this.streak = streak; }

    public BigDecimal getVirtualCash() { return virtualCash; }
    public void setVirtualCash(BigDecimal virtualCash) { this.virtualCash = virtualCash; }

    public String getCertificates() { return certificates; }
    public void setCertificates(String certificates) { this.certificates = certificates; }

    public boolean isEmailVerified() { return emailVerified; }
    public void setEmailVerified(boolean emailVerified) { this.emailVerified = emailVerified; }
}
