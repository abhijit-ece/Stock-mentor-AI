package com.stockmentor.controller;

import com.stockmentor.model.*;
import com.stockmentor.repository.*;
import com.stockmentor.service.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/portfolio")
public class PortfolioController {

    private final UserService userService;
    private final HoldingRepository holdingRepository;
    private final StockRepository stockRepository;
    private final TradeRepository tradeRepository;
    private final NotificationRepository notificationRepository;
    private final UserAchievementRepository userAchievementRepository;
    private final AchievementRepository achievementRepository;

    public PortfolioController(UserService userService,
                               HoldingRepository holdingRepository,
                               StockRepository stockRepository,
                               TradeRepository tradeRepository,
                               NotificationRepository notificationRepository,
                               UserAchievementRepository userAchievementRepository,
                               AchievementRepository achievementRepository) {
        this.userService = userService;
        this.holdingRepository = holdingRepository;
        this.stockRepository = stockRepository;
        this.tradeRepository = tradeRepository;
        this.notificationRepository = notificationRepository;
        this.userAchievementRepository = userAchievementRepository;
        this.achievementRepository = achievementRepository;
    }

    @GetMapping("/summary")
    public ResponseEntity<?> getPortfolioSummary() {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userService.getUserByUsername(username);

        List<Holding> holdings = holdingRepository.findByUserId(user.getId());
        BigDecimal totalHoldingsValue = BigDecimal.ZERO;
        BigDecimal totalInvested = BigDecimal.ZERO;
        BigDecimal todaysProfitLoss = BigDecimal.ZERO;

        for (Holding h : holdings) {
            Stock stock = stockRepository.findBySymbol(h.getSymbol()).orElse(null);
            if (stock != null) {
                BigDecimal currentVal = stock.getPrice().multiply(BigDecimal.valueOf(h.getQuantity()));
                BigDecimal buyCost = h.getAvgBuyPrice().multiply(BigDecimal.valueOf(h.getQuantity()));
                totalHoldingsValue = totalHoldingsValue.add(currentVal);
                totalInvested = totalInvested.add(buyCost);

                // calculate today's profit/loss based on prevPrice
                BigDecimal changePerShare = stock.getPrice().subtract(stock.getPrevPrice());
                todaysProfitLoss = todaysProfitLoss.add(changePerShare.multiply(BigDecimal.valueOf(h.getQuantity())));
            }
        }

        BigDecimal portfolioValue = user.getVirtualCash().add(totalHoldingsValue);
        BigDecimal totalReturn = portfolioValue.subtract(new BigDecimal("100000.00")); // initial starting cash
        double totalReturnPct = 0.0;
        if (totalInvested.compareTo(BigDecimal.ZERO) > 0) {
            totalReturnPct = totalHoldingsValue.subtract(totalInvested)
                    .divide(totalInvested, 4, RoundingMode.HALF_UP)
                    .multiply(BigDecimal.valueOf(100)).doubleValue();
        } else {
            // Overall return based on starting capital
            totalReturnPct = totalReturn.divide(new BigDecimal("100000.00"), 4, RoundingMode.HALF_UP)
                    .multiply(BigDecimal.valueOf(100)).doubleValue();
        }

        // Calculate Learning Progress and Streaks
        List<UserAchievement> achievements = userAchievementRepository.findByUserId(user.getId());

        Map<String, Object> summary = new HashMap<>();
        summary.put("portfolioValue", portfolioValue);
        summary.put("virtualCash", user.getVirtualCash());
        summary.put("todaysProfitLoss", todaysProfitLoss);
        summary.put("overallReturnPct", totalReturnPct);
        summary.put("totalInvestments", totalHoldingsValue);
        summary.put("totalInvestedCapital", totalInvested);
        summary.put("learningStreak", user.getStreak());
        summary.put("xp", user.getXp());
        summary.put("badgesCount", achievements.size());

        // Score based on diversification + performance
        double investmentScore = calculateInvestmentScore(holdings, totalReturnPct);
        summary.put("investmentScore", investmentScore);

        return ResponseEntity.ok(summary);
    }

    @GetMapping("/achievements")
    public ResponseEntity<?> getUserAchievements() {
        try {
            String username = SecurityContextHolder.getContext().getAuthentication().getName();
            User user = userService.getUserByUsername(username);

            List<Achievement> allAchievements = achievementRepository.findAll();
            List<UserAchievement> userUnlocked = userAchievementRepository.findByUserId(user.getId());
            Set<String> unlockedKeys = userUnlocked.stream()
                    .map(UserAchievement::getAchievementKey)
                    .collect(Collectors.toSet());

            List<Map<String, Object>> response = allAchievements.stream().map(a -> {
                Map<String, Object> map = new HashMap<>();
                map.put("key", a.getKey());
                map.put("name", a.getName());
                map.put("description", a.getDescription());
                map.put("badge", a.getBadge());
                map.put("xpReward", a.getXpReward());
                map.put("unlocked", unlockedKeys.contains(a.getKey()));

                Optional<UserAchievement> unlockOpt = userUnlocked.stream()
                        .filter(ua -> ua.getAchievementKey().equals(a.getKey()))
                        .findFirst();
                map.put("unlockedAt", unlockOpt.map(UserAchievement::getUnlockedAt).orElse(null));

                return map;
            }).collect(Collectors.toList());

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> err = new HashMap<>();
            err.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(err);
        }
    }

    private double calculateInvestmentScore(List<Holding> holdings, double returnPct) {
        if (holdings.isEmpty()) return 50.0; // base score

        long sectors = holdings.stream()
            .map(h -> stockRepository.findBySymbol(h.getSymbol()))
            .filter(Optional::isPresent)
            .map(opt -> opt.get().getSector())
            .distinct()
            .count();

        // Diversification score: 20 points per sector, max 60 points
        double divScore = Math.min(sectors * 20.0, 60.0);
        // Performance score: returnPct scaled, capped between 0 and 40 points
        double perfScore = Math.min(Math.max(50.0 + returnPct * 2.0, 0.0), 40.0);

        return Math.round((divScore + perfScore) * 10.0) / 10.0;
    }

    @GetMapping("/holdings")
    public ResponseEntity<?> getUserHoldings() {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userService.getUserByUsername(username);

        List<Holding> holdings = holdingRepository.findByUserId(user.getId());
        List<Map<String, Object>> list = new ArrayList<>();

        for (Holding h : holdings) {
            Stock stock = stockRepository.findBySymbol(h.getSymbol()).orElse(null);
            if (stock != null) {
                Map<String, Object> map = new HashMap<>();
                BigDecimal currentVal = stock.getPrice().multiply(BigDecimal.valueOf(h.getQuantity()));
                BigDecimal buyCost = h.getAvgBuyPrice().multiply(BigDecimal.valueOf(h.getQuantity()));
                BigDecimal profitLoss = currentVal.subtract(buyCost);
                double pnlPct = buyCost.compareTo(BigDecimal.ZERO) > 0 
                    ? profitLoss.divide(buyCost, 4, RoundingMode.HALF_UP).multiply(BigDecimal.valueOf(100)).doubleValue() 
                    : 0.0;

                map.put("symbol", h.getSymbol());
                map.put("name", stock.getName());
                map.put("quantity", h.getQuantity());
                map.put("avgBuyPrice", h.getAvgBuyPrice());
                map.put("currentPrice", stock.getPrice());
                map.put("currentValue", currentVal);
                map.put("profitLoss", profitLoss);
                map.put("profitLossPct", pnlPct);
                map.put("sector", stock.getSector());

                list.add(map);
            }
        }
        return ResponseEntity.ok(list);
    }

    @GetMapping("/dashboard/activity")
    public ResponseEntity<?> getRecentActivity() {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userService.getUserByUsername(username);

        List<Trade> trades = tradeRepository.findByUserIdOrderByTimestampDesc(user.getId());
        // Return top 10 recent activities
        List<Trade> recent = trades.stream().limit(10).collect(Collectors.toList());

        return ResponseEntity.ok(recent);
    }

    @GetMapping("/notifications")
    public ResponseEntity<?> getNotifications() {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userService.getUserByUsername(username);
        List<Notification> notifications = notificationRepository.findByUserIdOrderByTimestampDesc(user.getId());
        return ResponseEntity.ok(notifications);
    }

    @GetMapping("/charts")
    public ResponseEntity<?> getDashboardCharts() {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userService.getUserByUsername(username);

        List<Holding> holdings = holdingRepository.findByUserId(user.getId());
        List<Trade> trades = tradeRepository.findByUserId(user.getId());

        // 1. Portfolio Growth & Performance Chart (Area Charts)
        List<Map<String, Object>> portfolioGrowth = new ArrayList<>();
        LocalDate today = LocalDate.now();
        BigDecimal currentCash = user.getVirtualCash();
        BigDecimal totalHoldingsValue = BigDecimal.ZERO;
        for (Holding h : holdings) {
            Stock stock = stockRepository.findBySymbol(h.getSymbol()).orElse(null);
            if (stock != null) {
                totalHoldingsValue = totalHoldingsValue.add(stock.getPrice().multiply(BigDecimal.valueOf(h.getQuantity())));
            }
        }
        BigDecimal currentVal = currentCash.add(totalHoldingsValue);

        // Generate 30 days of growth retrospectively
        for (int i = 30; i >= 0; i--) {
            LocalDate date = today.minusDays(i);
            Map<String, Object> point = new HashMap<>();
            point.put("date", date.format(DateTimeFormatter.ofPattern("MMM dd")));
            
            // Simulating waves over past dates relative to current portfolio value
            double factor = 1.0 - 0.05 * Math.sin(i / 5.0) - 0.001 * i;
            BigDecimal simulatedVal = currentVal.multiply(BigDecimal.valueOf(factor)).setScale(2, RoundingMode.HALF_UP);
            BigDecimal simulatedProfit = simulatedVal.subtract(new BigDecimal("100000.00")); // overall profit

            point.put("value", simulatedVal);
            point.put("profit", simulatedProfit);
            portfolioGrowth.add(point);
        }

        // 2. Sector Allocation (Pie Chart)
        Map<String, BigDecimal> sectorValueMap = new HashMap<>();
        BigDecimal totalSecVal = BigDecimal.ZERO;
        for (Holding h : holdings) {
            Stock stock = stockRepository.findBySymbol(h.getSymbol()).orElse(null);
            if (stock != null) {
                BigDecimal val = stock.getPrice().multiply(BigDecimal.valueOf(h.getQuantity()));
                sectorValueMap.put(stock.getSector(), sectorValueMap.getOrDefault(stock.getSector(), BigDecimal.ZERO).add(val));
                totalSecVal = totalSecVal.add(val);
            }
        }
        List<Map<String, Object>> sectorAllocation = new ArrayList<>();
        for (Map.Entry<String, BigDecimal> entry : sectorValueMap.entrySet()) {
            Map<String, Object> map = new HashMap<>();
            map.put("name", entry.getKey());
            map.put("value", entry.getValue());
            double pct = totalSecVal.compareTo(BigDecimal.ZERO) > 0 
                ? entry.getValue().divide(totalSecVal, 4, RoundingMode.HALF_UP).multiply(BigDecimal.valueOf(100)).doubleValue()
                : 0.0;
            map.put("percentage", pct);
            sectorAllocation.add(map);
        }

        // 3. Investment Distribution (Donut Chart)
        List<Map<String, Object>> investmentDistribution = new ArrayList<>();
        for (Holding h : holdings) {
            Stock stock = stockRepository.findBySymbol(h.getSymbol()).orElse(null);
            if (stock != null) {
                Map<String, Object> map = new HashMap<>();
                BigDecimal val = stock.getPrice().multiply(BigDecimal.valueOf(h.getQuantity()));
                map.put("name", h.getSymbol());
                map.put("value", val);
                investmentDistribution.add(map);
            }
        }

        // 4. Top Holdings (Bar Chart)
        List<Map<String, Object>> topHoldings = investmentDistribution.stream()
                .sorted((a, b) -> ((BigDecimal) b.get("value")).compareTo((BigDecimal) a.get("value")))
                .limit(5)
                .collect(Collectors.toList());

        // 5. Monthly Return Graph
        List<Map<String, Object>> monthlyReturn = new ArrayList<>();
        String[] months = {"Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul"};
        double[] mockReturns = {3.2, -1.5, 4.8, 2.1, -0.8, 5.5, 1.2};
        for (int i = 0; i < months.length; i++) {
            Map<String, Object> map = new HashMap<>();
            map.put("name", months[i]);
            map.put("return", mockReturns[i]);
            monthlyReturn.add(map);
        }

        // 6. Cash Flow Chart
        List<Map<String, Object>> cashFlow = new ArrayList<>();
        for (int i = 0; i < months.length; i++) {
            Map<String, Object> map = new HashMap<>();
            map.put("name", months[i]);
            map.put("inflow", 15000 + i * 2000);
            map.put("outflow", 10000 + i * 1500);
            cashFlow.add(map);
        }

        // 7. XP Growth & Learning Progress (Line / Bar)
        List<Map<String, Object>> xpGrowth = new ArrayList<>();
        int currentXp = user.getXp();
        for (int i = 7; i >= 0; i--) {
            Map<String, Object> map = new HashMap<>();
            map.put("day", today.minusDays(i).format(DateTimeFormatter.ofPattern("EEE")));
            map.put("xp", Math.max(0, currentXp - i * 50));
            xpGrowth.add(map);
        }

        // 8. Risk Distribution (Radar Risk Index)
        List<Map<String, Object>> riskDistribution = new ArrayList<>();
        String[] indices = {"Concentration", "Sector Variance", "Volatility", "Liquidity", "Speculation"};
        double[] riskValues = {40, 60, 50, 70, 30}; // default safer values
        if (!holdings.isEmpty()) {
            // Adjust concentration score
            double maxHoldingPct = 0.0;
            BigDecimal totalInv = holdings.stream()
                .map(h -> {
                    Stock s = stockRepository.findBySymbol(h.getSymbol()).orElse(null);
                    return s != null ? s.getPrice().multiply(BigDecimal.valueOf(h.getQuantity())) : BigDecimal.ZERO;
                }).reduce(BigDecimal.ZERO, BigDecimal::add);

            if (totalInv.compareTo(BigDecimal.ZERO) > 0) {
                for (Holding h : holdings) {
                    Stock s = stockRepository.findBySymbol(h.getSymbol()).orElse(null);
                    if (s != null) {
                        BigDecimal v = s.getPrice().multiply(BigDecimal.valueOf(h.getQuantity()));
                        double pct = v.divide(totalInv, 4, RoundingMode.HALF_UP).multiply(BigDecimal.valueOf(100)).doubleValue();
                        if (pct > maxHoldingPct) maxHoldingPct = pct;
                    }
                }
            }
            riskValues[0] = Math.min(maxHoldingPct * 1.5, 100.0); // Concentration score
            riskValues[1] = Math.max(100.0 - sectorValueMap.size() * 20.0, 10.0); // low diversification score
            riskValues[2] = 50.0 + (maxHoldingPct > 50.0 ? 20.0 : -10.0); // volatility index
        }
        for (int i = 0; i < indices.length; i++) {
            Map<String, Object> map = new HashMap<>();
            map.put("subject", indices[i]);
            map.put("A", riskValues[i]);
            map.put("fullMark", 100);
            riskDistribution.add(map);
        }

        // 9. Calendar Heatmap of trades
        List<Map<String, Object>> calendarActivity = new ArrayList<>();
        // Group trades by date
        Map<LocalDate, Long> tradeCounts = trades.stream()
                .collect(Collectors.groupingBy(t -> t.getTimestamp().toLocalDate(), Collectors.counting()));
        for (int i = 90; i >= 0; i--) {
            LocalDate date = today.minusDays(i);
            Map<String, Object> map = new HashMap<>();
            map.put("date", date.toString());
            map.put("count", tradeCounts.getOrDefault(date, 0L));
            calendarActivity.add(map);
        }

        // Calculate dynamic recommendations, risk, diversification, worst holdings
        List<Map<String, Object>> worstHoldings = new ArrayList<>();
        List<String> suggestions = new ArrayList<>();
        
        double riskScore = 50.0; // base risk score
        double diversificationScore = 0.0;
        
        if (!holdings.isEmpty()) {
            // Sort holdings by current P&L
            List<Map<String, Object>> holdingsWithPnl = new ArrayList<>();
            BigDecimal totalInv = BigDecimal.ZERO;
            long sectors = sectorValueMap.size();
            
            for (Holding h : holdings) {
                Stock stock = stockRepository.findBySymbol(h.getSymbol()).orElse(null);
                if (stock != null) {
                    BigDecimal curVal = stock.getPrice().multiply(BigDecimal.valueOf(h.getQuantity()));
                    BigDecimal cost = h.getAvgBuyPrice().multiply(BigDecimal.valueOf(h.getQuantity()));
                    BigDecimal pnl = curVal.subtract(cost);
                    
                    totalInv = totalInv.add(curVal);
                    
                    Map<String, Object> hMap = new HashMap<>();
                    hMap.put("name", h.getSymbol());
                    hMap.put("pnl", pnl.doubleValue());
                    
                    String status = "profit";
                    if (pnl.compareTo(BigDecimal.ZERO) < 0) {
                        status = pnl.compareTo(BigDecimal.valueOf(-5000)) < 0 ? "high-loss" : "loss";
                    } else {
                        status = pnl.compareTo(BigDecimal.valueOf(5000)) > 0 ? "high-profit" : "profit";
                    }
                    hMap.put("status", status);
                    holdingsWithPnl.add(hMap);
                }
            }
            
            // Sort by P&L ascending for worst holdings
            worstHoldings = holdingsWithPnl.stream()
                .sorted((a, b) -> Double.compare((Double) a.get("pnl"), (Double) b.get("pnl")))
                .collect(Collectors.toList());
            
            // Diversification score
            diversificationScore = Math.min(sectors * 25.0, 100.0);
            
            // Risk score calculation
            double concentrationPenalty = 0.0;
            BigDecimal totalPortfolioVal = user.getVirtualCash().add(totalInv);
            
            String maxStock = "";
            double maxPct = 0.0;
            
            if (totalPortfolioVal.compareTo(BigDecimal.ZERO) > 0) {
                for (Holding h : holdings) {
                    Stock stock = stockRepository.findBySymbol(h.getSymbol()).orElse(null);
                    if (stock != null) {
                        BigDecimal curVal = stock.getPrice().multiply(BigDecimal.valueOf(h.getQuantity()));
                        double pct = curVal.divide(totalPortfolioVal, 4, RoundingMode.HALF_UP).multiply(BigDecimal.valueOf(100)).doubleValue();
                        if (pct > maxPct) {
                            maxPct = pct;
                            maxStock = h.getSymbol();
                        }
                    }
                }
            }
            
            if (maxPct > 40.0) {
                concentrationPenalty = (maxPct - 40.0) * 1.2;
                suggestions.add(String.format("Warning: High asset concentration detected in %s (%.1f%% of portfolio). Consider diversifying.", maxStock, maxPct));
            }
            
            if (sectors <= 1) {
                suggestions.add("Your investments are in only 1 sector. Spread risk by looking into FMCG, IT, or Finance sector alternatives.");
            } else if (sectors == 2) {
                suggestions.add("Moderate diversification with 2 sectors. Adding a third sector would decrease correlation risk.");
            }
            
            double cashWeight = 0.0;
            if (totalPortfolioVal.compareTo(BigDecimal.ZERO) > 0) {
                cashWeight = user.getVirtualCash().divide(totalPortfolioVal, 4, RoundingMode.HALF_UP).multiply(BigDecimal.valueOf(100)).doubleValue();
            }
            if (cashWeight > 70.0) {
                suggestions.add("High Cash Buffer: Over 70% of your capital is in idle cash. Invest in blue-chip stocks to build long-term returns.");
            } else if (cashWeight < 10.0) {
                suggestions.add("Low Cash Reserve: Under 10% cash liquidity. Maintain some cash buffer for unexpected market buying opportunities.");
            }
            
            riskScore = Math.min(Math.max(40.0 + concentrationPenalty + (100.0 - diversificationScore) * 0.4, 10.0), 100.0);
            
            if (suggestions.isEmpty()) {
                suggestions.add("Excellent allocation! Maintain your current diversification strategy.");
            }
        } else {
            suggestions.add("Your portfolio is empty. Search for TCS, RELIANCE, or TATAMOTORS on the Trade Desk and make your first investment!");
            diversificationScore = 0.0;
            riskScore = 20.0;
        }

        Map<String, Object> chartsData = new HashMap<>();
        chartsData.put("portfolioGrowth", portfolioGrowth);
        chartsData.put("sectorAllocation", sectorAllocation);
        chartsData.put("investmentDistribution", investmentDistribution);
        chartsData.put("topHoldings", topHoldings);
        chartsData.put("monthlyReturn", monthlyReturn);
        chartsData.put("cashFlow", cashFlow);
        chartsData.put("xpGrowth", xpGrowth);
        chartsData.put("riskDistribution", riskDistribution);
        chartsData.put("calendarActivity", calendarActivity);
        chartsData.put("worstHoldings", worstHoldings);
        chartsData.put("suggestions", suggestions);
        chartsData.put("riskScore", riskScore);
        chartsData.put("diversificationScore", diversificationScore);

        return ResponseEntity.ok(chartsData);
    }
}
