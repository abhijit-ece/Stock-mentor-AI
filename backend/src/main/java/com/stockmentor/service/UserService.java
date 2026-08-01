package com.stockmentor.service;

import com.stockmentor.model.User;
import com.stockmentor.model.Notification;
import com.stockmentor.repository.UserRepository;
import com.stockmentor.repository.NotificationRepository;
import com.stockmentor.security.JwtTokenProvider;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Optional;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final NotificationRepository notificationRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider tokenProvider;

    public UserService(UserRepository userRepository,
                       NotificationRepository notificationRepository,
                       PasswordEncoder passwordEncoder,
                       JwtTokenProvider tokenProvider) {
        this.userRepository = userRepository;
        this.notificationRepository = notificationRepository;
        this.passwordEncoder = passwordEncoder;
        this.tokenProvider = tokenProvider;
    }

    @Transactional
    public User registerUser(String username, String email, String password, String avatar) {
        if (userRepository.existsByUsername(username)) {
            throw new RuntimeException("Username is already taken!");
        }
        if (userRepository.existsByEmail(email)) {
            throw new RuntimeException("Email Address already in use!");
        }

        String encodedPassword = passwordEncoder.encode(password);
        String role = "ROLE_USER";
        if (username.equalsIgnoreCase("admin")) {
            role = "ROLE_ADMIN";
        }

        User user = new User(username, email, encodedPassword, role, avatar != null ? avatar : "avatar_1");
        user.setLastActiveDate(LocalDate.now());
        user.setStreak(1);

        // Generate 6-digit verification code
        String code = String.valueOf((int)(Math.random() * 900000) + 100000);
        user.setEmailVerificationCode(code);

        User savedUser = userRepository.save(user);

        // Send a welcome notification containing verification code
        Notification notification = new Notification(
            savedUser.getId(),
            "Welcome to StockMentor! Your email verification code is: " + code + ". Enter this code in your profile verify banner to unlock trading.",
            "NEWS",
            LocalDateTime.now()
        );
        notificationRepository.save(notification);

        return savedUser;
    }

    public String authenticateUser(String username, String password) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found with username: " + username));

        if (!passwordEncoder.matches(password, user.getPassword())) {
            throw new RuntimeException("Invalid username or password!");
        }

        // Update learning streak
        updateLearningStreak(user);

        return tokenProvider.generateToken(user.getUsername(), user.getRole());
    }

    public User getUserByUsername(String username) {
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found: " + username));
    }

    @Transactional
    public void addXp(User user, int amount, String reason) {
        user.setXp(user.getXp() + amount);
        userRepository.save(user);

        Notification notification = new Notification(
            user.getId(),
            "You earned +" + amount + " XP for " + reason + "!",
            "LESSON",
            LocalDateTime.now()
        );
        notificationRepository.save(notification);
    }

    @Transactional
    public void updateLearningStreak(User user) {
        LocalDate today = LocalDate.now();
        LocalDate lastActive = user.getLastActiveDate();

        if (lastActive == null) {
            user.setStreak(1);
            user.setLastActiveDate(today);
        } else if (lastActive.isBefore(today)) {
            if (lastActive.equals(today.minusDays(1))) {
                // Consecutive day
                user.setStreak(user.getStreak() + 1);
            } else if (lastActive.isBefore(today.minusDays(1))) {
                // Streak broken
                user.setStreak(1);
            }
            user.setLastActiveDate(today);
            userRepository.save(user);
        }
    }

    @Transactional
    public User saveUser(User user) {
        return userRepository.save(user);
    }
}
