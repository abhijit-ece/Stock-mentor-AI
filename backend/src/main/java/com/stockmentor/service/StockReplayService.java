package com.stockmentor.service;

import com.stockmentor.model.*;
import com.stockmentor.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.*;

@Service
public class StockReplayService {

    private final ReplaySessionRepository replaySessionRepository;
    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;
    private final TradeRepository tradeRepository;

    public StockReplayService(ReplaySessionRepository replaySessionRepository,
                              NotificationRepository notificationRepository,
                              UserRepository userRepository,
                              TradeRepository tradeRepository) {
        this.replaySessionRepository = replaySessionRepository;
        this.notificationRepository = notificationRepository;
        this.userRepository = userRepository;
        this.tradeRepository = tradeRepository;
    }

    // Historical Base Configs
    private static final Map<String, ReplayStockConfig> STOCK_CONFIGS = new HashMap<>();

    static {
        STOCK_CONFIGS.put("TCS", new ReplayStockConfig("TCS", "Tata Consultancy Services", 2000.0, "Technology"));
        STOCK_CONFIGS.put("RELIANCE", new ReplayStockConfig("RELIANCE", "Reliance Industries Ltd", 1500.0, "Energy"));
        STOCK_CONFIGS.put("HDFCBANK", new ReplayStockConfig("HDFCBANK", "HDFC Bank Ltd", 1200.0, "Financial Services"));
        STOCK_CONFIGS.put("TATAMOTORS", new ReplayStockConfig("TATAMOTORS", "Tata Motors Ltd", 200.0, "Automotive"));
        STOCK_CONFIGS.put("HUL", new ReplayStockConfig("HUL", "Hindustan Unilever Ltd", 2100.0, "FMCG"));
    }

    private static class ReplayStockConfig {
        String symbol;
        String name;
        double basePrice;
        String sector;

        ReplayStockConfig(String symbol, String name, double basePrice, String sector) {
            this.symbol = symbol;
            this.name = name;
            this.basePrice = basePrice;
            this.sector = sector;
        }
    }

    public BigDecimal calculateStockPrice(String symbol, LocalDate date) {
        ReplayStockConfig config = STOCK_CONFIGS.get(symbol.toUpperCase());
        if (config == null) return BigDecimal.ZERO;

        LocalDate anchorDate = LocalDate.of(2020, 1, 1);
        long days = ChronoUnit.DAYS.between(anchorDate, date);

        // Deterministic price waves
        double wave1 = 0.12 * Math.sin(days / 12.0);
        double wave2 = 0.08 * Math.cos(days / 45.0);
        double wave3 = 0.04 * Math.sin(days / 4.0);
        
        // Add unique stock trend
        double trend = 0.0003 * days; // moderate growth
        if (symbol.equalsIgnoreCase("TATAMOTORS")) {
            trend = 0.001 * days; // higher growth in 2020
        } else if (symbol.equalsIgnoreCase("HUL")) {
            trend = 0.0001 * days; // slow steady growth
        }

        double multiplier = 1.0 + wave1 + wave2 + wave3 + trend;
        if (multiplier < 0.1) multiplier = 0.1; // Floor price

        return BigDecimal.valueOf(config.basePrice * multiplier).setScale(2, RoundingMode.HALF_UP);
    }

    public String generateNewsForDate(LocalDate date) {
        String[] generalNews = {
            "RBI hints at micro-liquidity injection support for commercial banks.",
            "Inflation rates steady; analysts project minor rate changes in quarters.",
            "Global tech indicators stable as cloud enterprise demand holds strong.",
            "Automotive manufacturing sectors seek export incentives under new policy.",
            "Retail customer indices indicate standard consumer defensive purchasing patterns.",
            "Crude oil pricing fluctuations trigger defensive hedges in energy markets."
        };

        String[] positiveNews = {
            "TCS announces major hybrid-cloud multi-year migration contract with EU retail giant.",
            "Reliance Industries reveals strategic steps for green-hydrogen generation hubs.",
            "HDFC Bank gains active fund accumulation on positive quarterly margin forecasts.",
            "Tata Motors rolls out newest EV models; pre-orders outstrip supply indices.",
            "HUL gains premium product traction in rural market expansion drive."
        };

        String[] negativeNews = {
            "IT service sector reports high wage correction pressures; margins hit.",
            "Global energy commodity logistics face supply bottlenecks, raising input costs.",
            "Banking sectors brace for marginal NPA reserves increase amid credit growth deceleration.",
            "Supply chain delays for semiconductor microchips impact automotive targets.",
            "FMCG product lines experience packaging raw-material price surges."
        };

        int dayHash = Math.abs(date.hashCode());
        int newsCycle = dayHash % 3;

        if (newsCycle == 1) {
            return positiveNews[dayHash % positiveNews.length];
        } else if (newsCycle == 2) {
            return negativeNews[dayHash % negativeNews.length];
        } else {
            return generalNews[dayHash % generalNews.length];
        }
    }

    @Transactional
    public ReplaySession startSession(User user, LocalDate startDate) {
        // Deactivate existing sessions
        List<ReplaySession> sessions = replaySessionRepository.findByUserId(user.getId());
        for (ReplaySession s : sessions) {
            s.setActive(false);
            replaySessionRepository.save(s);
        }

        // Create new active session starting at startDate
        ReplaySession session = new ReplaySession(
            user.getId(),
            startDate,
            startDate,
            new BigDecimal("100000.00"),
            "[]", // empty holdings array as serialized JSON
            true
        );

        ReplaySession savedSession = replaySessionRepository.save(session);

        Notification notification = new Notification(
            user.getId(),
            "Started a new Stock Replay Session from " + startDate + ". Apply your strategies!",
            "CHALLENGE",
            LocalDateTime.now()
        );
        notificationRepository.save(notification);

        return savedSession;
    }

    public Optional<ReplaySession> getActiveSession(User user) {
        return replaySessionRepository.findByUserIdAndActive(user.getId(), true);
    }

    @Transactional
    public ReplaySession advanceDay(User user) {
        ReplaySession session = getActiveSession(user)
                .orElseThrow(() -> new RuntimeException("No active Replay Session found!"));

        LocalDate nextDay = session.getCurrentDate().plusDays(1);
        
        // Skip weekends to match real stock markets
        if (nextDay.getDayOfWeek().getValue() == 6) { // Saturday
            nextDay = nextDay.plusDays(2);
        } else if (nextDay.getDayOfWeek().getValue() == 7) { // Sunday
            nextDay = nextDay.plusDays(1);
        }

        session.setCurrentDate(nextDay);
        return replaySessionRepository.save(session);
    }

    @Transactional
    public ReplaySession executeReplayOrder(User user, String symbol, int quantity, String type, String reason) {
        ReplaySession session = getActiveSession(user)
                .orElseThrow(() -> new RuntimeException("No active Replay Session found!"));

        BigDecimal stockPrice = calculateStockPrice(symbol, session.getCurrentDate());
        BigDecimal totalCost = stockPrice.multiply(BigDecimal.valueOf(quantity));

        // Parse serialized holdings: format: [{"symbol":"TCS","quantity":10,"avgBuyPrice":2000.00}]
        List<ReplayHolding> holdings = parseHoldings(session.getHoldingsState());

        if (type.equalsIgnoreCase("BUY")) {
            if (session.getCash().compareTo(totalCost) < 0) {
                throw new RuntimeException("Insufficient replay cash!");
            }
            session.setCash(session.getCash().subtract(totalCost));

            Optional<ReplayHolding> existing = holdings.stream()
                    .filter(h -> h.getSymbol().equalsIgnoreCase(symbol))
                    .findFirst();

            if (existing.isPresent()) {
                ReplayHolding h = existing.get();
                int oldQty = h.getQuantity();
                BigDecimal oldPrice = h.getAvgBuyPrice();

                BigDecimal newTotalCost = oldPrice.multiply(BigDecimal.valueOf(oldQty)).add(totalCost);
                int newQty = oldQty + quantity;
                BigDecimal newAvg = newTotalCost.divide(BigDecimal.valueOf(newQty), 2, RoundingMode.HALF_UP);

                h.setQuantity(newQty);
                h.setAvgBuyPrice(newAvg);
            } else {
                holdings.add(new ReplayHolding(symbol.toUpperCase(), quantity, stockPrice));
            }
        } else if (type.equalsIgnoreCase("SELL")) {
            ReplayHolding existing = holdings.stream()
                    .filter(h -> h.getSymbol().equalsIgnoreCase(symbol))
                    .findFirst()
                    .orElseThrow(() -> new RuntimeException("Holding not found for symbol: " + symbol));

            if (existing.getQuantity() < quantity) {
                throw new RuntimeException("Insufficient shares in replay!");
            }

            session.setCash(session.getCash().add(totalCost));
            existing.setQuantity(existing.getQuantity() - quantity);
            
            if (existing.getQuantity() == 0) {
                holdings.remove(existing);
            }
        } else {
            throw new RuntimeException("Invalid trade type");
        }

        session.setHoldingsState(serializeHoldings(holdings));
        ReplaySession updatedSession = replaySessionRepository.save(session);

        // Record a mock trade trace inside standard trade logs for journaling
        Trade trade = new Trade(user.getId(), symbol.toUpperCase(), quantity, stockPrice, type.toUpperCase(), LocalDateTime.now());
        trade.setReason("[Stock Replay - Date: " + session.getCurrentDate() + "] " + reason);
        trade.setMentorAnalysis("Replay Insights: Traded at simulated price ₹" + stockPrice + " corresponding to " + session.getCurrentDate() + ".");
        tradeRepository.save(trade);

        return updatedSession;
    }

    // JSON Helper methods
    public List<ReplayHolding> parseHoldings(String json) {
        if (json == null || json.isEmpty() || json.equals("[]")) {
            return new ArrayList<>();
        }
        
        List<ReplayHolding> list = new ArrayList<>();
        try {
            // Simple parsing to avoid Jackson overhead in test fallback
            String content = json.replace("[", "").replace("]", "").trim();
            if (content.isEmpty()) return list;

            String[] objects = content.split("\\},\\{");
            for (String obj : objects) {
                String cleanObj = obj.replace("{", "").replace("}", "");
                String[] fields = cleanObj.split(",");
                String symbol = "";
                int quantity = 0;
                BigDecimal avgBuyPrice = BigDecimal.ZERO;

                for (String field : fields) {
                    String[] kv = field.split(":");
                    String key = kv[0].replace("\"", "").trim();
                    String val = kv[1].replace("\"", "").trim();

                    if (key.equals("symbol")) symbol = val;
                    else if (key.equals("quantity")) quantity = Integer.parseInt(val);
                    else if (key.equals("avgBuyPrice")) avgBuyPrice = new BigDecimal(val);
                }
                list.add(new ReplayHolding(symbol, quantity, avgBuyPrice));
            }
        } catch (Exception e) {
            // fallback returns empty list on parse error
        }
        return list;
    }

    public String serializeHoldings(List<ReplayHolding> holdings) {
        if (holdings == null || holdings.isEmpty()) {
            return "[]";
        }
        StringBuilder sb = new StringBuilder();
        sb.append("[");
        for (int i = 0; i < holdings.size(); i++) {
            ReplayHolding h = holdings.get(i);
            sb.append("{\"symbol\":\"").append(h.getSymbol())
              .append("\",\"quantity\":").append(h.getQuantity())
              .append(",\"avgBuyPrice\":").append(h.getAvgBuyPrice())
              .append("}");
            if (i < holdings.size() - 1) {
                sb.append(",");
            }
        }
        sb.append("]");
        return sb.toString();
    }

    // Helper DTO
    public static class ReplayHolding {
        private String symbol;
        private int quantity;
        private BigDecimal avgBuyPrice;

        public ReplayHolding() {}

        public ReplayHolding(String symbol, int quantity, BigDecimal avgBuyPrice) {
            this.symbol = symbol;
            this.quantity = quantity;
            this.avgBuyPrice = avgBuyPrice;
        }

        public String getSymbol() { return symbol; }
        public void setSymbol(String symbol) { this.symbol = symbol; }

        public int getQuantity() { return quantity; }
        public void setQuantity(int quantity) { this.quantity = quantity; }

        public BigDecimal getAvgBuyPrice() { return avgBuyPrice; }
        public void setAvgBuyPrice(BigDecimal avgBuyPrice) { this.avgBuyPrice = avgBuyPrice; }
    }
}
