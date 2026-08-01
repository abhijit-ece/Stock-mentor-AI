package com.stockmentor.controller;

import com.stockmentor.dto.ChallengeSubmitRequest;
import com.stockmentor.model.*;
import com.stockmentor.repository.*;
import com.stockmentor.service.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;

@RestController
@RequestMapping("/api/challenges")
public class ChallengeController {

    private final ChallengeRepository challengeRepository;
    private final SubmissionRepository submissionRepository;
    private final UserService userService;
    private final NotificationRepository notificationRepository;

    public ChallengeController(ChallengeRepository challengeRepository,
                               SubmissionRepository submissionRepository,
                               UserService userService,
                               NotificationRepository notificationRepository) {
        this.challengeRepository = challengeRepository;
        this.submissionRepository = submissionRepository;
        this.userService = userService;
        this.notificationRepository = notificationRepository;
    }

    @GetMapping("/active")
    public ResponseEntity<?> getActiveChallenge() {
        LocalDate today = LocalDate.now();
        Optional<Challenge> challengeOpt = challengeRepository.findByDate(today);

        // Fallback: If no challenge seeded for today, return the first one available in the DB
        if (challengeOpt.isEmpty()) {
            List<Challenge> list = challengeRepository.findAll();
            if (!list.isEmpty()) {
                return ResponseEntity.ok(list.get(0));
            } else {
                return ResponseEntity.notFound().build();
            }
        }

        return ResponseEntity.ok(challengeOpt.get());
    }

    @PostMapping("/submit/{id}")
    public ResponseEntity<?> submitChallenge(@PathVariable Long id, @RequestBody ChallengeSubmitRequest request) {
        try {
            String username = SecurityContextHolder.getContext().getAuthentication().getName();
            User user = userService.getUserByUsername(username);

            Challenge challenge = challengeRepository.findById(id)
                    .orElseThrow(() -> new RuntimeException("Challenge not found with ID: " + id));

            // Check if already submitted
            Optional<Submission> existing = submissionRepository.findByUserIdAndChallengeId(user.getId(), id);
            if (existing.isPresent()) {
                throw new RuntimeException("You have already completed this daily challenge!");
            }

            // Award XP
            int xpReward = challenge.getRewardXp();
            user.setXp(user.getXp() + xpReward);
            userService.saveUser(user);

            // Log submission
            Submission submission = new Submission(
                user.getId(),
                id,
                request.getChoice(),
                request.getRationale(),
                xpReward,
                LocalDate.now()
            );
            submissionRepository.save(submission);

            // Save Notification
            Notification notification = new Notification(
                user.getId(),
                "Completed Daily Challenge! Earned +" + xpReward + " XP.",
                "CHALLENGE",
                LocalDateTime.now()
            );
            notificationRepository.save(notification);

            Map<String, Object> response = new HashMap<>();
            response.put("choice", request.getChoice());
            response.put("explanation", challenge.getExplanation());
            response.put("xpEarned", xpReward);
            response.put("newXp", user.getXp());
            response.put("message", "Daily Challenge submitted successfully!");

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> err = new HashMap<>();
            err.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(err);
        }
    }

    @GetMapping("/submissions")
    public ResponseEntity<?> getSubmissions() {
        try {
            String username = SecurityContextHolder.getContext().getAuthentication().getName();
            User user = userService.getUserByUsername(username);
            List<Submission> submissions = submissionRepository.findByUserId(user.getId());
            return ResponseEntity.ok(submissions);
        } catch (Exception e) {
            Map<String, String> err = new HashMap<>();
            err.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(err);
        }
    }
}
