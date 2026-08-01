package com.stockmentor.service;

import com.stockmentor.model.Stock;
import com.stockmentor.model.WatchlistItem;
import com.stockmentor.model.Notification;
import com.stockmentor.repository.StockRepository;
import com.stockmentor.repository.WatchlistItemRepository;
import com.stockmentor.repository.NotificationRepository;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class MarketSimulatorService {

    private final StockRepository stockRepository;
    private final WatchlistItemRepository watchlistRepository;
    private final NotificationRepository notificationRepository;

    public MarketSimulatorService(StockRepository stockRepository,
                                  WatchlistItemRepository watchlistRepository,
                                  NotificationRepository notificationRepository) {
        this.stockRepository = stockRepository;
        this.watchlistRepository = watchlistRepository;
        this.notificationRepository = notificationRepository;
    }

    // Runs every 60 seconds to simulate a live market
    @Scheduled(fixedRate = 60000)
    @Transactional
    public void simulatePriceFluctuations() {
        List<Stock> stocks = stockRepository.findAll();
        for (Stock stock : stocks) {
            BigDecimal prevPrice = stock.getPrice();
            
            // Random walk factor: between -1.5% and +1.5%
            double changePct = (Math.random() * 0.03) - 0.015;
            BigDecimal factor = BigDecimal.valueOf(1.0 + changePct);
            BigDecimal newPrice = prevPrice.multiply(factor).setScale(2, RoundingMode.HALF_UP);
            
            // Basic guard rails so stock prices don't drop to 0
            if (newPrice.compareTo(BigDecimal.TEN) < 0) {
                newPrice = BigDecimal.valueOf(10.00);
            }
            
            stock.setPrevPrice(prevPrice);
            stock.setPrice(newPrice);
            stockRepository.save(stock);
            
            checkWatchlistAlerts(stock);
        }
    }

    private void checkWatchlistAlerts(Stock stock) {
        List<WatchlistItem> items = watchlistRepository.findBySymbol(stock.getSymbol().toUpperCase());
        for (WatchlistItem item : items) {
            BigDecimal alertPrice = item.getAlertPrice();
            if (alertPrice != null && alertPrice.compareTo(BigDecimal.ZERO) > 0) {
                BigDecimal prev = stock.getPrevPrice();
                BigDecimal curr = stock.getPrice();
                
                boolean crossedUp = prev.compareTo(alertPrice) <= 0 && curr.compareTo(alertPrice) >= 0;
                boolean crossedDown = prev.compareTo(alertPrice) >= 0 && curr.compareTo(alertPrice) <= 0;
                
                if (crossedUp || crossedDown) {
                    Notification notification = new Notification(
                        item.getUserId(),
                        "Watchlist Alert: " + stock.getSymbol() + " has reached your target of " + alertPrice + "! Currently trading at: " + curr,
                        "NEWS",
                        LocalDateTime.now()
                    );
                    notificationRepository.save(notification);
                    
                    // Reset alert after triggering so it doesn't spam the user
                    item.setAlertPrice(null);
                    watchlistRepository.save(item);
                }
            }
        }
    }
}
