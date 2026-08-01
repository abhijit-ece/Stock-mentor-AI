package com.stockmentor.controller;

import com.stockmentor.dto.TradeRequest;
import com.stockmentor.model.Trade;
import com.stockmentor.model.User;
import com.stockmentor.service.TradeService;
import com.stockmentor.service.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/trades")
public class TradeController {

    private final TradeService tradeService;
    private final UserService userService;

    public TradeController(TradeService tradeService, UserService userService) {
        this.tradeService = tradeService;
        this.userService = userService;
    }

    @PostMapping("/execute")
    public ResponseEntity<?> executeTrade(@RequestBody TradeRequest request) {
        try {
            String username = SecurityContextHolder.getContext().getAuthentication().getName();
            User user = userService.getUserByUsername(username);

            if (!user.isEmailVerified()) {
                throw new RuntimeException("Please verify your email address to unlock virtual trading!");
            }

            Trade trade = tradeService.executeTrade(
                    user,
                    request.getSymbol(),
                    request.getQuantity(),
                    request.getType(),
                    request.getReason(),
                    request.getExpectedResult()
            );

            return ResponseEntity.ok(trade);
        } catch (Exception e) {
            Map<String, String> err = new HashMap<>();
            err.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(err);
        }
    }

    @GetMapping("/history")
    public ResponseEntity<?> getTradeHistory() {
        try {
            String username = SecurityContextHolder.getContext().getAuthentication().getName();
            User user = userService.getUserByUsername(username);
            List<Trade> history = tradeService.getTradeHistory(user.getId());
            return ResponseEntity.ok(history);
        } catch (Exception e) {
            Map<String, String> err = new HashMap<>();
            err.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(err);
        }
    }
}
