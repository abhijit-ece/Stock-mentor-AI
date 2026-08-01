package com.stockmentor.controller;

import com.stockmentor.dto.AuthRequest;
import com.stockmentor.dto.AuthResponse;
import com.stockmentor.dto.RegisterRequest;
import com.stockmentor.model.User;
import com.stockmentor.model.Notification;
import com.stockmentor.repository.UserRepository;
import com.stockmentor.repository.NotificationRepository;
import com.stockmentor.service.UserService;
import com.stockmentor.service.TradeService;
import java.time.LocalDateTime;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserService userService;
    private final TradeService tradeService;
    private final UserRepository userRepository;
    private final NotificationRepository notificationRepository;

    public AuthController(UserService userService, TradeService tradeService, UserRepository userRepository, NotificationRepository notificationRepository) {
        this.userService = userService;
        this.tradeService = tradeService;
        this.userRepository = userRepository;
        this.notificationRepository = notificationRepository;
    }

    @PostMapping("/signup")
    public ResponseEntity<?> registerUser(@RequestBody RegisterRequest signUpRequest) {
        try {
            User user = userService.registerUser(
                    signUpRequest.getUsername(),
                    signUpRequest.getEmail(),
                    signUpRequest.getPassword(),
                    signUpRequest.getAvatar()
            );
            Map<String, String> response = new HashMap<>();
            response.put("message", "User registered successfully!");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> err = new HashMap<>();
            err.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(err);
        }
    }

    @PostMapping("/login")
    public ResponseEntity<?> authenticateUser(@RequestBody AuthRequest loginRequest) {
        try {
            String token = userService.authenticateUser(loginRequest.getUsername(), loginRequest.getPassword());
            User user = userService.getUserByUsername(loginRequest.getUsername());

            return ResponseEntity.ok(new AuthResponse(
                    token,
                    user.getUsername(),
                    user.getEmail(),
                    user.getRole(),
                    user.getAvatar(),
                    user.getXp(),
                    user.getStreak(),
                    user.getVirtualCash(),
                    user.getCertificates(),
                    user.isEmailVerified()
            ));
        } catch (Exception e) {
            Map<String, String> err = new HashMap<>();
            err.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(err);
        }
    }

    @GetMapping("/profile")
    public ResponseEntity<?> getUserProfile() {
        try {
            String username = SecurityContextHolder.getContext().getAuthentication().getName();
            User user = userService.getUserByUsername(username);
            
            // Check streak trigger on page load
            userService.updateLearningStreak(user);

            Map<String, Object> profile = new HashMap<>();
            profile.put("id", user.getId());
            profile.put("username", user.getUsername());
            profile.put("email", user.getEmail());
            profile.put("role", user.getRole());
            profile.put("avatar", user.getAvatar());
            profile.put("xp", user.getXp());
            profile.put("streak", user.getStreak());
            profile.put("virtualCash", user.getVirtualCash());
            profile.put("certificates", user.getCertificates());
            profile.put("emailVerified", user.isEmailVerified());

            return ResponseEntity.ok(profile);
        } catch (Exception e) {
            Map<String, String> err = new HashMap<>();
            err.put("error", e.getMessage());
            return ResponseEntity.status(401).body(err);
        }
    }

    @PostMapping("/verify-email")
    public ResponseEntity<?> verifyEmail(@RequestBody Map<String, String> payload) {
        try {
            String username = SecurityContextHolder.getContext().getAuthentication().getName();
            User user = userService.getUserByUsername(username);
            String code = payload.get("code");
            if (code == null || code.trim().isEmpty()) {
                throw new RuntimeException("Verification code cannot be empty!");
            }
            if (user.isEmailVerified()) {
                throw new RuntimeException("Account is already verified!");
            }
            if (!code.trim().equals(user.getEmailVerificationCode())) {
                throw new RuntimeException("Invalid verification code! Check notifications.");
            }
            user.setEmailVerified(true);
            
            // Award 200 XP for verification completion
            user.setXp(user.getXp() + 200);
            userRepository.save(user);

            // Send verification success notification
            Notification notification = new Notification(
                user.getId(),
                "Congratulations! Your account is verified and virtual trading is unlocked. You earned 200 XP!",
                "ACHIEVEMENT",
                LocalDateTime.now()
            );
            notificationRepository.save(notification);

            Map<String, String> response = new HashMap<>();
            response.put("message", "Email verified successfully! Virtual trading unlocked.");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> err = new HashMap<>();
            err.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(err);
        }
    }

    @PutMapping("/profile/avatar")
    public ResponseEntity<?> updateAvatar(@RequestBody Map<String, String> payload) {
        try {
            String username = SecurityContextHolder.getContext().getAuthentication().getName();
            User user = userService.getUserByUsername(username);
            String avatar = payload.get("avatar");
            if (avatar == null || avatar.trim().isEmpty()) {
                throw new RuntimeException("Avatar cannot be empty");
            }
            user.setAvatar(avatar);
            userRepository.save(user);

            Map<String, String> response = new HashMap<>();
            response.put("message", "Avatar updated successfully!");
            response.put("avatar", avatar);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> err = new HashMap<>();
            err.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(err);
        }
    }

    @PostMapping("/portfolio/reset")
    public ResponseEntity<?> resetPortfolio() {
        try {
            String username = SecurityContextHolder.getContext().getAuthentication().getName();
            User user = userService.getUserByUsername(username);
            tradeService.resetUserPortfolio(user);

            Map<String, String> response = new HashMap<>();
            response.put("message", "Portfolio reset successfully!");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> err = new HashMap<>();
            err.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(err);
        }
    }
}
