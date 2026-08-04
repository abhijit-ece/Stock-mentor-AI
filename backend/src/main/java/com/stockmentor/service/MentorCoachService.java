package com.stockmentor.service;

import com.stockmentor.model.User;
import com.stockmentor.model.Stock;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;

@Service
public class MentorCoachService {

    public String generateBuyInsights(User user, Stock stock, int quantity, String reason) {
        BigDecimal tradeCost = stock.getPrice().multiply(BigDecimal.valueOf(quantity));
        BigDecimal cash = user.getVirtualCash();
        BigDecimal totalCapital = cash.add(tradeCost); // approximate capital

        // Percent calculation
        double percentOfCapital = 0.0;
        if (totalCapital.compareTo(BigDecimal.ZERO) > 0) {
            percentOfCapital = tradeCost.divide(totalCapital, 4, RoundingMode.HALF_UP)
                    .multiply(BigDecimal.valueOf(100)).doubleValue();
        }

        StringBuilder insights = new StringBuilder();
        
        // Rule 1: Concentration Risk
        if (percentOfCapital > 30.0) {
            insights.append("⚠️ [Portfolio Coach Alert]: Concentration Risk detected. Buying ")
                    .append(stock.getSymbol())
                    .append(" allocates ")
                    .append(String.format("%.1f", percentOfCapital))
                    .append("% of your available capital to a single stock. A market correction could heavily impact your portfolio value. Consider capping individual holdings at 10-15%.\n\n");
        }

        // Rule 2: Low-Quality Rationale Check
        String reasonLower = reason != null ? reason.toLowerCase() : "";
        if (reasonLower.trim().length() < 15 || reasonLower.contains("hype") || reasonLower.contains("moon") || reasonLower.contains("tip") || reasonLower.contains("tweet")) {
            insights.append("💡 [Mentor Insight]: Your trading thesis appears to rely on social buzz or short-term momentum. Successful investing requires analyzing business fundamentals (Earnings, Debt) or technical setups. We highly recommend completing the 'Fundamental Analysis' lesson in the Learning Center.\n\n");
        } else {
            String safeReason = reason != null ? reason.trim() : "";
            insights.append("🎓 [Learning Coach]: Excellent habit of detailing your trade thesis. Entering ")
                    .append(stock.getSymbol())
                    .append(" based on '")
                    .append(safeReason.length() > 50 ? safeReason.substring(0, 50) + "..." : safeReason)
                    .append("' helps track logical errors when reviewing your Learning Journal.\n\n");
        }

        // Rule 3: High-Beta / Tech volatility suggestion
        String sector = stock.getSector() != null ? stock.getSector() : "Unknown";
        if ("Technology".equalsIgnoreCase(sector) || "Crypto".equalsIgnoreCase(sector)) {
            insights.append("🛡️ [Smart Suggestion]: Technology stocks are high-growth but highly volatile. Balance this tech entry by picking defensives (FMCG or Pharma) or adding an index ETF to hedge your risks.");
        } else {
            insights.append("📈 [Market Mentor]: Sector: ")
                    .append(sector)
                    .append(" has distinct cycles. Monitor sector rotation patterns to time your entries.");
        }

        return insights.toString();
    }

    public String generateSellInsights(User user, Stock stock, int quantity, BigDecimal avgBuyPrice, BigDecimal gainLoss) {
        BigDecimal buyCost = avgBuyPrice.multiply(BigDecimal.valueOf(quantity));
        double returnPct = 0.0;
        if (buyCost.compareTo(BigDecimal.ZERO) > 0) {
            returnPct = gainLoss.divide(buyCost, 4, RoundingMode.HALF_UP)
                    .multiply(BigDecimal.valueOf(100)).doubleValue();
        }

        StringBuilder insights = new StringBuilder();

        if (gainLoss.compareTo(BigDecimal.ZERO) >= 0) {
            // Profit
            insights.append("🎉 [Market Mentor]: Profitable trade! You unlocked a return of +")
                    .append(String.format("%.2f", returnPct))
                    .append("% (₹")
                    .append(gainLoss.setScale(2, RoundingMode.HALF_UP))
                    .append(") on ")
                    .append(stock.getSymbol())
                    .append(". Locking in profits is a critical trading discipline. Consider reinvesting these earnings into stable dividend-yielding stocks or mutual funds to grow your compound returns.");
        } else {
            // Loss
            insights.append("📉 [Portfolio Coach]: Unfavorable outcome. You realized a loss of ")
                    .append(String.format("%.2f", returnPct))
                    .append("% (₹")
                    .append(gainLoss.setScale(2, RoundingMode.HALF_UP))
                    .append(") on ")
                    .append(stock.getSymbol())
                    .append(". Every professional trader experiences losses. The key difference is capital preservation. Read the 'Stop Loss' lesson to learn how to automatically exit bad trades before they destroy your cash reserves.");
        }

        return insights.toString();
    }
}
