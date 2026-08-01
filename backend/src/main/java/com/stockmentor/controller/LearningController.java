package com.stockmentor.controller;

import com.stockmentor.dto.QuizSubmitRequest;
import com.stockmentor.model.*;
import com.stockmentor.repository.UserProgressRepository;
import com.stockmentor.service.LearningService;
import com.stockmentor.service.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/learning")
public class LearningController {

    private final LearningService learningService;
    private final UserService userService;
    private final UserProgressRepository userProgressRepository;

    public LearningController(LearningService learningService,
                              UserService userService,
                              UserProgressRepository userProgressRepository) {
        this.learningService = learningService;
        this.userService = userService;
        this.userProgressRepository = userProgressRepository;
    }

    @GetMapping("/lessons")
    public ResponseEntity<?> getAllLessons() {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userService.getUserByUsername(username);

        List<Lesson> lessons = learningService.getAllLessons();
        List<UserProgress> progress = userProgressRepository.findByUserId(user.getId());
        
        List<Long> completedIds = progress.stream()
                .filter(UserProgress::isCompleted)
                .map(UserProgress::getLessonId)
                .collect(Collectors.toList());

        List<Map<String, Object>> response = lessons.stream().map(l -> {
            Map<String, Object> map = new HashMap<>();
            map.put("id", l.getId());
            map.put("title", l.getTitle());
            map.put("content", l.getContent());
            map.put("level", l.getLevel());
            map.put("category", l.getCategory());
            map.put("estimatedTime", l.getEstimatedTime());
            map.put("completed", completedIds.contains(l.getId()));
            return map;
        }).collect(Collectors.toList());

        return ResponseEntity.ok(response);
    }

    @GetMapping("/lessons/{level}")
    public ResponseEntity<?> getLessonsByLevel(@PathVariable String level) {
        List<Lesson> lessons = learningService.getLessonsByLevel(level);
        return ResponseEntity.ok(lessons);
    }

    @GetMapping("/lessons/detail/{id}")
    public ResponseEntity<?> getLessonDetail(@PathVariable Long id) {
        return learningService.getLessonById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/quizzes/{lessonId}")
    public ResponseEntity<?> getQuizzesForLesson(@PathVariable Long lessonId) {
        List<Quiz> quizzes = learningService.getQuizzesForLesson(lessonId);
        return ResponseEntity.ok(quizzes);
    }

    @PostMapping("/quizzes/submit/{quizId}")
    public ResponseEntity<?> submitQuiz(@PathVariable Long quizId, @RequestBody QuizSubmitRequest request) {
        try {
            String username = SecurityContextHolder.getContext().getAuthentication().getName();
            User user = userService.getUserByUsername(username);

            boolean isCorrect = learningService.submitQuizAnswer(user, quizId, request.getSelectedOption());

            Map<String, Object> response = new HashMap<>();
            response.put("correct", isCorrect);
            response.put("xp", user.getXp());
            response.put("streak", user.getStreak());
            response.put("certificates", user.getCertificates());
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> err = new HashMap<>();
            err.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(err);
        }
    }
}
