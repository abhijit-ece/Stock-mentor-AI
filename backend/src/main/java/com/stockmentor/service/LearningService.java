package com.stockmentor.service;

import com.stockmentor.model.*;
import com.stockmentor.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class LearningService {

    private final UserRepository userRepository;
    private final LessonRepository lessonRepository;
    private final QuizRepository quizRepository;
    private final UserProgressRepository userProgressRepository;
    private final NotificationRepository notificationRepository;
    private final UserAchievementRepository userAchievementRepository;
    private final AchievementRepository achievementRepository;

    public LearningService(UserRepository userRepository,
                           LessonRepository lessonRepository,
                           QuizRepository quizRepository,
                           UserProgressRepository userProgressRepository,
                           NotificationRepository notificationRepository,
                           UserAchievementRepository userAchievementRepository,
                           AchievementRepository achievementRepository) {
        this.userRepository = userRepository;
        this.lessonRepository = lessonRepository;
        this.quizRepository = quizRepository;
        this.userProgressRepository = userProgressRepository;
        this.notificationRepository = notificationRepository;
        this.userAchievementRepository = userAchievementRepository;
        this.achievementRepository = achievementRepository;
    }

    public List<Lesson> getAllLessons() {
        return lessonRepository.findAll();
    }

    public List<Lesson> getLessonsByLevel(String level) {
        return lessonRepository.findByLevel(level.toUpperCase());
    }

    public Optional<Lesson> getLessonById(Long id) {
        return lessonRepository.findById(id);
    }

    public List<Quiz> getQuizzesForLesson(Long lessonId) {
        return quizRepository.findByLessonId(lessonId);
    }

    @Transactional
    public boolean submitQuizAnswer(User user, Long quizId, String selectedOption) {
        Quiz quiz = quizRepository.findById(quizId)
                .orElseThrow(() -> new RuntimeException("Quiz not found with ID: " + quizId));

        boolean isCorrect = quiz.getCorrectAnswer().equalsIgnoreCase(selectedOption.trim());

        if (isCorrect) {
            // Mark progress
            Long lessonId = quiz.getLessonId();
            Optional<UserProgress> progressOpt = userProgressRepository.findByUserIdAndLessonId(user.getId(), lessonId);
            
            if (progressOpt.isEmpty() || !progressOpt.get().isCompleted()) {
                UserProgress progress = progressOpt.orElse(new UserProgress(user.getId(), lessonId, true));
                progress.setCompleted(true);
                userProgressRepository.save(progress);

                // Award 50 XP
                user.setXp(user.getXp() + 50);
                userRepository.save(user);

                Notification notification = new Notification(
                    user.getId(),
                    "Correct answer! You completed the lesson and earned +50 XP.",
                    "LESSON",
                    LocalDateTime.now()
                );
                notificationRepository.save(notification);

                // Check if certificate can be issued
                checkAndIssueCertificate(user, quiz.getLessonId());
            }
        }

        return isCorrect;
    }

    private void checkAndIssueCertificate(User user, Long completedLessonId) {
        Lesson completedLesson = lessonRepository.findById(completedLessonId).orElse(null);
        if (completedLesson == null) return;

        String level = completedLesson.getLevel(); // BEGINNER, INTERMEDIATE, ADVANCED
        
        // Find all lessons for this level
        List<Lesson> levelLessons = lessonRepository.findByLevel(level);
        List<Long> levelLessonIds = levelLessons.stream().map(Lesson::getId).collect(Collectors.toList());

        // Find completed user progress for this user
        List<UserProgress> userProgressList = userProgressRepository.findByUserId(user.getId());
        List<Long> completedIds = userProgressList.stream()
                .filter(UserProgress::isCompleted)
                .map(UserProgress::getLessonId)
                .collect(Collectors.toList());

        boolean completedAll = completedIds.containsAll(levelLessonIds);

        if (completedAll) {
            String currentCertificates = user.getCertificates();
            if (currentCertificates == null) {
                currentCertificates = "";
            }

            if (!currentCertificates.contains(level)) {
                String newCertificates = currentCertificates.isEmpty() ? level : currentCertificates + "," + level;
                user.setCertificates(newCertificates);
                
                // Award 200 XP bonus
                user.setXp(user.getXp() + 200);
                userRepository.save(user);

                Notification certNotification = new Notification(
                    user.getId(),
                    "Congratulations! You completed the " + level + " course. Your certificate is now ready in your profile! +200 XP",
                    "ACHIEVEMENT",
                    LocalDateTime.now()
                );
                notificationRepository.save(certNotification);

                // Unlock LONG_TERM_INVESTOR achievement if all 3 courses are completed
                if (newCertificates.contains("BEGINNER") && newCertificates.contains("INTERMEDIATE") && newCertificates.contains("ADVANCED")) {
                    unlockAchievement(user, "LONG_TERM_INVESTOR");
                }
            }
        }
    }

    private void unlockAchievement(User user, String key) {
        if (!userAchievementRepository.existsByUserIdAndAchievementKey(user.getId(), key)) {
            achievementRepository.findByKey(key).ifPresent(achievement -> {
                UserAchievement userAchievement = new UserAchievement(user.getId(), key, LocalDateTime.now());
                userAchievementRepository.save(userAchievement);

                // Add XP Reward
                user.setXp(user.getXp() + achievement.getXpReward());
                userRepository.save(user);

                Notification notification = new Notification(
                    user.getId(),
                    "Achievement Unlocked: " + achievement.getName() + "! Earned " + achievement.getXpReward() + " XP.",
                    "ACHIEVEMENT",
                    LocalDateTime.now()
                );
                notificationRepository.save(notification);
            });
        }
    }
}
