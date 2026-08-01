package com.stockmentor.service;

import com.stockmentor.model.*;
import com.stockmentor.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class TradeService {

    private final UserRepository userRepository;
    private final StockRepository stockRepository;
    private final HoldingRepository holdingRepository;
    private final TradeRepository tradeRepository;
    private final NotificationRepository notificationRepository;
    private final UserAchievementRepository userAchievementRepository;
    private final AchievementRepository achievementRepository;
    private final MentorCoachService mentorCoachService;

    public TradeService(UserRepository userRepository,
                        StockRepository stockRepository,
                        HoldingRepository holdingRepository,
                        TradeRepository tradeRepository,
                        NotificationRepository notificationRepository,
                        UserAchievementRepository userAchievementRepository,
                        AchievementRepository achievementRepository,
                        MentorCoachService mentorCoachService) {
        this.userRepository = userRepository;
        this.stockRepository = stockRepository;
        this.holdingRepository = holdingRepository;
        this.tradeRepository = tradeRepository;
        this.notificationRepository = notificationRepository;
        this.userAchievementRepository = userAchievementRepository;
        this.achievementRepository = achievementRepository;
        this.mentorCoachService = mentorCoachService;
    }

    @Transactional
    public Trade executeTrade(User user, String symbol, int quantity, String type, String reason, String expectedResult) {
        if (quantity <= 0) {
            throw new RuntimeException("Quantity must be greater than zero");
        }

        Stock stock = stockRepository.findBySymbol(symbol.toUpperCase())
                .orElseThrow(() -> new RuntimeException("Stock not found with symbol: " + symbol));

        BigDecimal price = stock.getPrice();
        BigDecimal totalCost = price.multiply(BigDecimal.valueOf(quantity));
        Trade trade = new Trade(user.getId(), stock.getSymbol(), quantity, price, type.toUpperCase(), LocalDateTime.now());
        trade.setReason(reason);
        trade.setExpectedResult(expectedResult);

        if (type.equalsIgnoreCase("BUY")) {
            // Check cash
            if (user.getVirtualCash().compareTo(totalCost) < 0) {
                throw new RuntimeException("Insufficient virtual cash! Required: ₹" + totalCost + ", Available: ₹" + user.getVirtualCash());
            }

            // Deduct cash
            user.setVirtualCash(user.getVirtualCash().subtract(totalCost));
            userRepository.save(user);

            // Update holdings
            Optional<Holding> existingHoldingOpt = holdingRepository.findByUserIdAndSymbol(user.getId(), stock.getSymbol());
            Holding holding;
            if (existingHoldingOpt.isPresent()) {
                holding = existingHoldingOpt.get();
                int oldQty = holding.getQuantity();
                BigDecimal oldPrice = holding.getAvgBuyPrice();

                BigDecimal totalOldCost = oldPrice.multiply(BigDecimal.valueOf(oldQty));
                BigDecimal totalNewCost = totalOldCost.add(totalCost);
                int totalQty = oldQty + quantity;

                BigDecimal newAvgPrice = totalNewCost.divide(BigDecimal.valueOf(totalQty), 2, RoundingMode.HALF_UP);
                holding.setQuantity(totalQty);
                holding.setAvgBuyPrice(newAvgPrice);
            } else {
                holding = new Holding(user.getId(), stock.getSymbol(), quantity, price);
            }
            holdingRepository.save(holding);

            // Generate Mentor Insights
            String insights = mentorCoachService.generateBuyInsights(user, stock, quantity, reason);
            trade.setMentorAnalysis(insights);
            tradeRepository.save(trade);

            // Check Achievements
            checkAndUnlockAchievement(user, "FIRST_TRADE");
            checkSectorDiversification(user);

        } else if (type.equalsIgnoreCase("SELL")) {
            Holding holding = holdingRepository.findByUserIdAndSymbol(user.getId(), stock.getSymbol())
                    .orElseThrow(() -> new RuntimeException("You do not hold stock: " + symbol));

            if (holding.getQuantity() < quantity) {
                throw new RuntimeException("Not enough shares to sell! Holding: " + holding.getQuantity() + ", Trying to sell: " + quantity);
            }

            // Calculate profit/loss
            BigDecimal avgBuyPrice = holding.getAvgBuyPrice();
            BigDecimal buyCost = avgBuyPrice.multiply(BigDecimal.valueOf(quantity));
            BigDecimal sellRevenue = price.multiply(BigDecimal.valueOf(quantity));
            BigDecimal gainLoss = sellRevenue.subtract(buyCost);

            // Add cash
            user.setVirtualCash(user.getVirtualCash().add(sellRevenue));
            userRepository.save(user);

            // Update holding
            int remainingQty = holding.getQuantity() - quantity;
            if (remainingQty == 0) {
                holdingRepository.delete(holding);
            } else {
                holding.setQuantity(remainingQty);
                holdingRepository.save(holding);
            }

            // Learning Journal close logic
            String actual = (reason != null && !reason.trim().isEmpty()) ? reason.trim() : "Sold at ₹" + price + " per share. Net Profit/Loss: ₹" + gainLoss;
            String lesson = (expectedResult != null && !expectedResult.trim().isEmpty()) ? expectedResult.trim() : (gainLoss.compareTo(BigDecimal.ZERO) >= 0 
                ? "Took profit successfully. Followed investment target." 
                : "Sold for a loss. Must re-examine entry point analysis.");
            trade.setActualResult(actual);
            trade.setLessonLearned(lesson);

            // Generate Mentor Insights
            String insights = mentorCoachService.generateSellInsights(user, stock, quantity, avgBuyPrice, gainLoss);
            trade.setMentorAnalysis(insights);
            tradeRepository.save(trade);

            // Check Achievements
            if (gainLoss.compareTo(BigDecimal.ZERO) > 0) {
                checkAndUnlockAchievement(user, "FIRST_PROFIT");
            }
        } else {
            throw new RuntimeException("Invalid trade type: " + type);
        }

        // Check 100 trades achievement for both buy and sell
        List<Trade> allTrades = tradeRepository.findByUserId(user.getId());
        if (allTrades.size() >= 100) {
            checkAndUnlockAchievement(user, "HUNDRED_TRADES");
        }

        // Generate alert if cash balance is low (below ₹10,000)
        if (user.getVirtualCash().compareTo(BigDecimal.valueOf(10000)) < 0) {
            Notification lowBalNotify = new Notification(
                user.getId(),
                "Warning: Your virtual cash balance is below ₹10,000. Trade carefully!",
                "BALANCE",
                LocalDateTime.now()
            );
            notificationRepository.save(lowBalNotify);
        }

        return trade;
    }

    public void checkAndUnlockAchievement(User user, String key) {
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

    private void checkSectorDiversification(User user) {
        List<Holding> holdings = holdingRepository.findByUserId(user.getId());
        long uniqueSectors = holdings.stream()
            .map(h -> stockRepository.findBySymbol(h.getSymbol()))
            .filter(Optional::isPresent)
            .map(opt -> opt.get().getSector())
            .distinct()
            .count();

        if (uniqueSectors >= 3) {
            checkAndUnlockAchievement(user, "DIVERSIFIED_INVESTOR");
        }
    }

    @Transactional
    public void resetUserPortfolio(User user) {
        List<Holding> holdings = holdingRepository.findByUserId(user.getId());
        holdingRepository.deleteAll(holdings);

        user.setVirtualCash(new BigDecimal("100000.00"));
        userRepository.save(user);

        Trade resetTrade = new Trade(user.getId(), "RESET", 0, BigDecimal.ZERO, "RESET", LocalDateTime.now());
        resetTrade.setReason("User voluntarily reset their portfolio back to starting conditions.");
        resetTrade.setMentorAnalysis("Mentor Suggestion: Portfolio reset is a fresh start! Try applying diversification principles on this run.");
        tradeRepository.save(resetTrade);

        Notification notification = new Notification(
            user.getId(),
            "Your portfolio has been reset back to ₹100,000 starting cash.",
            "NEWS",
            LocalDateTime.now()
        );
        notificationRepository.save(notification);
     }

    public List<Trade> getTradeHistory(Long userId) {
        return tradeRepository.findByUserIdOrderByTimestampDesc(userId);
    }
}
