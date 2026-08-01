package com.stockmentor.controller;

import com.stockmentor.dto.ReplayOrderRequest;
import com.stockmentor.dto.ReplayStartRequest;
import com.stockmentor.model.*;
import com.stockmentor.service.StockReplayService;
import com.stockmentor.service.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.*;

@RestController
@RequestMapping("/api/replay")
public class ReplayController {

    private final StockReplayService replayService;
    private final UserService userService;

    public ReplayController(StockReplayService replayService, UserService userService) {
        this.replayService = replayService;
        this.userService = userService;
    }

    @PostMapping("/start")
    public ResponseEntity<?> startReplay(@RequestBody ReplayStartRequest request) {
        try {
            String username = SecurityContextHolder.getContext().getAuthentication().getName();
            User user = userService.getUserByUsername(username);

            LocalDate startDate = LocalDate.parse(request.getStartDate());
            ReplaySession session = replayService.startSession(user, startDate);

            return ResponseEntity.ok(session);
        } catch (Exception e) {
            Map<String, String> err = new HashMap<>();
            err.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(err);
        }
    }

    @GetMapping("/active")
    public ResponseEntity<?> getActiveReplay() {
        try {
            String username = SecurityContextHolder.getContext().getAuthentication().getName();
            User user = userService.getUserByUsername(username);

            Optional<ReplaySession> sessionOpt = replayService.getActiveSession(user);
            if (sessionOpt.isEmpty()) {
                Map<String, String> err = new HashMap<>();
                err.put("error", "No active replay session. Go start one!");
                return ResponseEntity.status(404).body(err);
            }

            ReplaySession session = sessionOpt.get();
            List<StockReplayService.ReplayHolding> holdings = replayService.parseHoldings(session.getHoldingsState());

            // Build dynamic list of stocks at replay current date
            List<Map<String, Object>> stockList = new ArrayList<>();
            String[] tickers = {"TCS", "RELIANCE", "HDFCBANK", "TATAMOTORS", "HUL"};
            BigDecimal totalHoldingsValue = BigDecimal.ZERO;

            for (String t : tickers) {
                BigDecimal price = replayService.calculateStockPrice(t, session.getCurrentDate());
                BigDecimal prevPrice = replayService.calculateStockPrice(t, session.getCurrentDate().minusDays(1));
                
                Map<String, Object> stockMap = new HashMap<>();
                stockMap.put("symbol", t);
                stockMap.put("price", price);
                stockMap.put("prevPrice", prevPrice);
                stockList.add(stockMap);

                // calculate current value of holdings
                Optional<StockReplayService.ReplayHolding> matchingHolding = holdings.stream()
                        .filter(h -> h.getSymbol().equalsIgnoreCase(t))
                        .findFirst();
                if (matchingHolding.isPresent()) {
                    BigDecimal holdingVal = price.multiply(BigDecimal.valueOf(matchingHolding.get().getQuantity()));
                    totalHoldingsValue = totalHoldingsValue.add(holdingVal);
                }
            }

            Map<String, Object> state = new HashMap<>();
            state.put("id", session.getId());
            state.put("startDate", session.getStartDate());
            state.put("currentDate", session.getCurrentDate());
            state.put("cash", session.getCash());
            state.put("holdings", holdings);
            state.put("holdingsValue", totalHoldingsValue);
            state.put("portfolioValue", session.getCash().add(totalHoldingsValue));
            state.put("stocks", stockList);
            state.put("news", replayService.generateNewsForDate(session.getCurrentDate()));

            return ResponseEntity.ok(state);
        } catch (Exception e) {
            Map<String, String> err = new HashMap<>();
            err.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(err);
        }
    }

    @PostMapping("/advance")
    public ResponseEntity<?> advanceDay() {
        try {
            String username = SecurityContextHolder.getContext().getAuthentication().getName();
            User user = userService.getUserByUsername(username);

            ReplaySession session = replayService.advanceDay(user);
            return ResponseEntity.ok(session);
        } catch (Exception e) {
            Map<String, String> err = new HashMap<>();
            err.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(err);
        }
    }

    @PostMapping("/trade")
    public ResponseEntity<?> executeReplayOrder(@RequestBody ReplayOrderRequest request) {
        try {
            String username = SecurityContextHolder.getContext().getAuthentication().getName();
            User user = userService.getUserByUsername(username);

            ReplaySession session = replayService.executeReplayOrder(
                    user,
                    request.getSymbol(),
                    request.getQuantity(),
                    request.getType(),
                    request.getReason()
            );

            return ResponseEntity.ok(session);
        } catch (Exception e) {
            Map<String, String> err = new HashMap<>();
            err.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(err);
        }
    }

    @GetMapping("/history/{symbol}")
    public ResponseEntity<?> getReplayStockHistory(@PathVariable String symbol) {
        try {
            String username = SecurityContextHolder.getContext().getAuthentication().getName();
            User user = userService.getUserByUsername(username);

            Optional<ReplaySession> sessionOpt = replayService.getActiveSession(user);
            if (sessionOpt.isEmpty()) {
                throw new RuntimeException("No active replay session.");
            }

            ReplaySession session = sessionOpt.get();
            LocalDate currentDate = session.getCurrentDate();

            List<Map<String, Object>> history = new ArrayList<>();
            LocalDate runner = currentDate.minusDays(25); // scan back 25 days to filter weekends and get 15 trading days
            
            while (runner.isBefore(currentDate) || runner.isEqual(currentDate)) {
                // If it is a weekday
                if (runner.getDayOfWeek().getValue() < 6) {
                    BigDecimal price = replayService.calculateStockPrice(symbol, runner);
                    Map<String, Object> point = new HashMap<>();
                    point.put("date", runner.getMonth().name().substring(0, 3) + " " + runner.getDayOfMonth());
                    point.put("price", price);
                    history.add(point);
                }
                runner = runner.plusDays(1);
            }
            
            if (history.size() > 15) {
                history = history.subList(history.size() - 15, history.size());
            }

            return ResponseEntity.ok(history);
        } catch (Exception e) {
            Map<String, String> err = new HashMap<>();
            err.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(err);
        }
    }
}
