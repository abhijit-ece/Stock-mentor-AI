package com.stockmentor.controller;

import com.stockmentor.model.*;
import com.stockmentor.repository.*;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.*;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final UserRepository userRepository;
    private final LessonRepository lessonRepository;
    private final QuizRepository quizRepository;
    private final ChallengeRepository challengeRepository;
    private final StockRepository stockRepository;
    private final TradeRepository tradeRepository;

    public AdminController(UserRepository userRepository,
                           LessonRepository lessonRepository,
                           QuizRepository quizRepository,
                           ChallengeRepository challengeRepository,
                           StockRepository stockRepository,
                           TradeRepository tradeRepository) {
        this.userRepository = userRepository;
        this.lessonRepository = lessonRepository;
        this.quizRepository = quizRepository;
        this.challengeRepository = challengeRepository;
        this.stockRepository = stockRepository;
        this.tradeRepository = tradeRepository;
    }

    @GetMapping("/users")
    public ResponseEntity<List<User>> getAllUsers() {
        return ResponseEntity.ok(userRepository.findAll());
    }

    @GetMapping("/challenges")
    public ResponseEntity<List<Challenge>> getAllChallenges() {
        return ResponseEntity.ok(challengeRepository.findAll());
    }

    @GetMapping("/stocks")
    public ResponseEntity<List<Stock>> getAllStocks() {
        return ResponseEntity.ok(stockRepository.findAll());
    }

    @GetMapping("/analytics")
    public ResponseEntity<?> getAnalytics() {
        long totalUsers = userRepository.count();
        long totalTrades = tradeRepository.count();
        long totalLessons = lessonRepository.count();
        long totalChallenges = challengeRepository.count();

        List<User> users = userRepository.findAll();
        double avgXp = users.stream().mapToInt(User::getXp).average().orElse(0.0);
        double avgStreak = users.stream().mapToInt(User::getStreak).average().orElse(0.0);

        Map<String, Object> analytics = new HashMap<>();
        analytics.put("totalUsers", totalUsers);
        analytics.put("totalTrades", totalTrades);
        analytics.put("totalLessons", totalLessons);
        analytics.put("totalChallenges", totalChallenges);
        analytics.put("averageXp", Math.round(avgXp * 10.0) / 10.0);
        analytics.put("averageStreak", Math.round(avgStreak * 10.0) / 10.0);

        return ResponseEntity.ok(analytics);
    }

    // --- Lesson CRUD ---
    @PostMapping("/lessons")
    public ResponseEntity<Lesson> createLesson(@RequestBody Lesson lesson) {
        return ResponseEntity.ok(lessonRepository.save(lesson));
    }

    @PutMapping("/lessons/{id}")
    public ResponseEntity<Lesson> updateLesson(@PathVariable Long id, @RequestBody Lesson lessonDetails) {
        Lesson lesson = lessonRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Lesson not found: " + id));
        lesson.setTitle(lessonDetails.getTitle());
        lesson.setContent(lessonDetails.getContent());
        lesson.setLevel(lessonDetails.getLevel());
        lesson.setCategory(lessonDetails.getCategory());
        lesson.setEstimatedTime(lessonDetails.getEstimatedTime());
        return ResponseEntity.ok(lessonRepository.save(lesson));
    }

    @DeleteMapping("/lessons/{id}")
    public ResponseEntity<?> deleteLesson(@PathVariable Long id) {
        lessonRepository.deleteById(id);
        Map<String, String> response = new HashMap<>();
        response.put("message", "Lesson deleted successfully!");
        return ResponseEntity.ok(response);
    }

    // --- Quiz CRUD ---
    @PostMapping("/quizzes")
    public ResponseEntity<Quiz> createQuiz(@RequestBody Quiz quiz) {
        return ResponseEntity.ok(quizRepository.save(quiz));
    }

    @PutMapping("/quizzes/{id}")
    public ResponseEntity<Quiz> updateQuiz(@PathVariable Long id, @RequestBody Quiz quizDetails) {
        Quiz quiz = quizRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Quiz not found: " + id));
        quiz.setQuestion(quizDetails.getQuestion());
        quiz.setOptionA(quizDetails.getOptionA());
        quiz.setOptionB(quizDetails.getOptionB());
        quiz.setOptionC(quizDetails.getOptionC());
        quiz.setOptionD(quizDetails.getOptionD());
        quiz.setCorrectAnswer(quizDetails.getCorrectAnswer());
        quiz.setExplanation(quizDetails.getExplanation());
        return ResponseEntity.ok(quizRepository.save(quiz));
    }

    @DeleteMapping("/quizzes/{id}")
    public ResponseEntity<?> deleteQuiz(@PathVariable Long id) {
        quizRepository.deleteById(id);
        Map<String, String> response = new HashMap<>();
        response.put("message", "Quiz deleted successfully!");
        return ResponseEntity.ok(response);
    }

    // --- Challenge CRUD ---
    @PostMapping("/challenges")
    public ResponseEntity<Challenge> createChallenge(@RequestBody Challenge challenge) {
        return ResponseEntity.ok(challengeRepository.save(challenge));
    }

    @PutMapping("/challenges/{id}")
    public ResponseEntity<Challenge> updateChallenge(@PathVariable Long id, @RequestBody Challenge challengeDetails) {
        Challenge challenge = challengeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Challenge not found: " + id));
        challenge.setScenarioText(challengeDetails.getScenarioText());
        challenge.setBudget(challengeDetails.getBudget());
        challenge.setOptionA(challengeDetails.getOptionA());
        challenge.setOptionB(challengeDetails.getOptionB());
        challenge.setExplanation(challengeDetails.getExplanation());
        challenge.setRewardXp(challengeDetails.getRewardXp());
        return ResponseEntity.ok(challengeRepository.save(challenge));
    }

    @DeleteMapping("/challenges/{id}")
    public ResponseEntity<?> deleteChallenge(@PathVariable Long id) {
        challengeRepository.deleteById(id);
        Map<String, String> response = new HashMap<>();
        response.put("message", "Challenge deleted successfully!");
        return ResponseEntity.ok(response);
    }

    // --- Stock CRUD ---
    @PostMapping("/stocks")
    public ResponseEntity<Stock> createStock(@RequestBody Stock stock) {
        return ResponseEntity.ok(stockRepository.save(stock));
    }

    @PutMapping("/stocks/{id}")
    public ResponseEntity<Stock> updateStock(@PathVariable Long id, @RequestBody Stock stockDetails) {
        Stock stock = stockRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Stock not found: " + id));
        stock.setPrice(stockDetails.getPrice());
        stock.setPrevPrice(stockDetails.getPrevPrice());
        stock.setHigh(stockDetails.getHigh());
        stock.setLow(stockDetails.getLow());
        stock.setVolume(stockDetails.getVolume());
        return ResponseEntity.ok(stockRepository.save(stock));
    }
}
