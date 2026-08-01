package com.stockmentor.controller;

import com.stockmentor.model.*;
import com.stockmentor.repository.*;
import com.stockmentor.service.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/stocks")
public class StockController {

    private final StockRepository stockRepository;
    private final WatchlistItemRepository watchlistRepository;
    private final UserService userService;
    private final com.stockmentor.service.TradeService tradeService;

    public StockController(StockRepository stockRepository,
                           WatchlistItemRepository watchlistRepository,
                           UserService userService,
                           com.stockmentor.service.TradeService tradeService) {
        this.stockRepository = stockRepository;
        this.watchlistRepository = watchlistRepository;
        this.userService = userService;
        this.tradeService = tradeService;
    }

    @GetMapping
    public ResponseEntity<List<Stock>> getAllStocks() {
        return ResponseEntity.ok(stockRepository.findAll());
    }

    @GetMapping("/search")
    public ResponseEntity<List<Stock>> searchStocks(@RequestParam String q) {
        String query = q.toLowerCase();
        List<Stock> matched = stockRepository.findAll().stream()
                .filter(s -> s.getSymbol().toLowerCase().contains(query) || s.getName().toLowerCase().contains(query))
                .collect(Collectors.toList());
        return ResponseEntity.ok(matched);
    }

    @GetMapping("/detail/{symbol}")
    public ResponseEntity<?> getStockDetail(@PathVariable String symbol) {
        Optional<Stock> stockOpt = stockRepository.findBySymbol(symbol.toUpperCase());
        if (stockOpt.isEmpty()) {
            Map<String, String> err = new HashMap<>();
            err.put("error", "Stock not found with symbol: " + symbol);
            return ResponseEntity.badRequest().body(err);
        }
        return ResponseEntity.ok(stockOpt.get());
    }

    @GetMapping("/gainers-losers")
    public ResponseEntity<?> getGainersAndLosers() {
        List<Stock> stocks = stockRepository.findAll();
        
        // Calculate percentage change for each stock
        List<Map<String, Object>> stockChanges = new ArrayList<>();
        for (Stock s : stocks) {
            BigDecimal change = s.getPrice().subtract(s.getPrevPrice());
            double changePct = s.getPrevPrice().compareTo(BigDecimal.ZERO) > 0 
                ? change.divide(s.getPrevPrice(), 4, RoundingMode.HALF_UP).multiply(BigDecimal.valueOf(100)).doubleValue()
                : 0.0;
            
            Map<String, Object> map = new HashMap<>();
            map.put("symbol", s.getSymbol());
            map.put("name", s.getName());
            map.put("price", s.getPrice());
            map.put("change", change);
            map.put("changePct", changePct);
            map.put("sector", s.getSector());
            stockChanges.add(map);
        }

        // Sort by change percentage
        List<Map<String, Object>> sorted = stockChanges.stream()
                .sorted((a, b) -> Double.compare((Double) b.get("changePct"), (Double) a.get("changePct")))
                .collect(Collectors.toList());

        List<Map<String, Object>> gainers = sorted.stream().limit(3).collect(Collectors.toList());
        
        List<Map<String, Object>> losers = new ArrayList<>();
        for (int i = sorted.size() - 1; i >= Math.max(0, sorted.size() - 3); i--) {
            losers.add(sorted.get(i));
        }

        Map<String, Object> response = new HashMap<>();
        response.put("gainers", gainers);
        response.put("losers", losers);

        return ResponseEntity.ok(response);
    }

    @GetMapping("/watchlist")
    public ResponseEntity<?> getWatchlist() {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userService.getUserByUsername(username);

        List<WatchlistItem> items = watchlistRepository.findByUserId(user.getId());
        List<Map<String, Object>> response = new ArrayList<>();

        for (WatchlistItem item : items) {
            Stock stock = stockRepository.findBySymbol(item.getSymbol()).orElse(null);
            if (stock != null) {
                Map<String, Object> map = new HashMap<>();
                BigDecimal change = stock.getPrice().subtract(stock.getPrevPrice());
                double changePct = stock.getPrevPrice().compareTo(BigDecimal.ZERO) > 0 
                    ? change.divide(stock.getPrevPrice(), 4, RoundingMode.HALF_UP).multiply(BigDecimal.valueOf(100)).doubleValue()
                    : 0.0;

                map.put("id", item.getId());
                map.put("symbol", item.getSymbol());
                map.put("name", stock.getName());
                map.put("price", stock.getPrice());
                map.put("change", change);
                map.put("changePct", changePct);
                map.put("alertPrice", item.getAlertPrice());
                response.add(map);
            }
        }
        return ResponseEntity.ok(response);
    }

    @PostMapping("/watchlist/toggle/{symbol}")
    public ResponseEntity<?> toggleWatchlist(@PathVariable String symbol) {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userService.getUserByUsername(username);

        Optional<WatchlistItem> existing = watchlistRepository.findByUserIdAndSymbol(user.getId(), symbol.toUpperCase());
        Map<String, Object> response = new HashMap<>();

        if (existing.isPresent()) {
            watchlistRepository.delete(existing.get());
            response.put("message", "Stock removed from watchlist");
            response.put("status", "REMOVED");
        } else {
            WatchlistItem newItem = new WatchlistItem(user.getId(), symbol.toUpperCase());
            watchlistRepository.save(newItem);
            response.put("message", "Stock added to watchlist");
            response.put("status", "ADDED");
        }
        return ResponseEntity.ok(response);
    }

    @PostMapping("/watchlist/alert/{symbol}")
    public ResponseEntity<?> setWatchlistAlert(@PathVariable String symbol, @RequestBody Map<String, BigDecimal> payload) {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userService.getUserByUsername(username);

        BigDecimal alertPrice = payload.get("alertPrice");
        WatchlistItem item = watchlistRepository.findByUserIdAndSymbol(user.getId(), symbol.toUpperCase())
                .orElse(new WatchlistItem(user.getId(), symbol.toUpperCase()));

        item.setAlertPrice(alertPrice);
        watchlistRepository.save(item);

        // Unlock RISK_MASTER achievement
        tradeService.checkAndUnlockAchievement(user, "RISK_MASTER");

        Map<String, String> response = new HashMap<>();
        response.put("message", "Alert price updated successfully for " + symbol);
        return ResponseEntity.ok(response);
    }
}
