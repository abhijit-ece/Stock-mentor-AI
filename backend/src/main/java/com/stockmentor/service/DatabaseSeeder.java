package com.stockmentor.service;

import com.stockmentor.model.*;
import com.stockmentor.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Component
public class DatabaseSeeder implements CommandLineRunner {

    private final StockRepository stockRepository;
    private final LessonRepository lessonRepository;
    private final QuizRepository quizRepository;
    private final ChallengeRepository challengeRepository;
    private final AchievementRepository achievementRepository;

    public DatabaseSeeder(StockRepository stockRepository,
                          LessonRepository lessonRepository,
                          QuizRepository quizRepository,
                          ChallengeRepository challengeRepository,
                          AchievementRepository achievementRepository) {
        this.stockRepository = stockRepository;
        this.lessonRepository = lessonRepository;
        this.quizRepository = quizRepository;
        this.challengeRepository = challengeRepository;
        this.achievementRepository = achievementRepository;
    }

    @Override
    public void run(String... args) throws Exception {
        seedStocks();
        seedLessonsAndQuizzes();
        seedAchievements();
        seedChallenges();
    }

    private void seedStocks() {
        if (stockRepository.count() == 0) {
            stockRepository.save(new Stock("TCS", "Tata Consultancy Services Ltd", new BigDecimal("3500.00"), new BigDecimal("3450.00"), "Technology"));
            stockRepository.save(new Stock("RELIANCE", "Reliance Industries Ltd", new BigDecimal("2400.00"), new BigDecimal("2430.00"), "Energy"));
            stockRepository.save(new Stock("HDFCBANK", "HDFC Bank Ltd", new BigDecimal("1600.00"), new BigDecimal("1590.00"), "Financial Services"));
            stockRepository.save(new Stock("INFY", "Infosys Ltd", new BigDecimal("1450.00"), new BigDecimal("1470.00"), "Technology"));
            stockRepository.save(new Stock("TATAMOTORS", "Tata Motors Ltd", new BigDecimal("620.00"), new BigDecimal("595.00"), "Automotive"));
            stockRepository.save(new Stock("HUL", "Hindustan Unilever Ltd", new BigDecimal("2500.00"), new BigDecimal("2520.00"), "FMCG"));
            stockRepository.save(new Stock("SUNPHARMA", "Sun Pharmaceutical Industries Ltd", new BigDecimal("1150.00"), new BigDecimal("1135.00"), "Pharma"));
            stockRepository.save(new Stock("ICICIBANK", "ICICI Bank Ltd", new BigDecimal("950.00"), new BigDecimal("960.00"), "Financial Services"));
            stockRepository.save(new Stock("ITC", "ITC Ltd", new BigDecimal("440.00"), new BigDecimal("442.00"), "FMCG"));
            stockRepository.save(new Stock("L&T", "Larsen & Toubro Ltd", new BigDecimal("2900.00"), new BigDecimal("2860.00"), "Infrastructure"));
        }
    }

    private void seedLessonsAndQuizzes() {
        if (lessonRepository.count() == 0) {
            // --- BEGINNER ---
            Lesson l1 = lessonRepository.save(new Lesson(
                "What is a Stock?",
                "### Understanding Equity\n\nAt its core, a **stock** (also known as equity or a share) represents fractional ownership in a corporation. When you buy a share of a company like Apple or Reliance, you are purchasing a tiny piece of that company's assets and earnings.\n\n#### Why do companies issue stocks?\nCompanies issue stocks to raise capital (money) to fund expansion, research, or pay off debt. Instead of borrowing from a bank, they sell parts of the company to the public.\n\n#### Key Takeaways:\n1. Owning stock makes you a **shareholder**.\n2. Shareholders benefit when the company grows in value.\n3. Companies share profits through **dividends**.",
                "BEGINNER", "Basics", 5
            ));
            quizRepository.save(new Quiz(
                l1.getId(),
                "What does owning a stock represent?",
                "A loan made to the company that must be paid back with interest.",
                "Fractional ownership in a corporation.",
                "A guarantee that the company's price will rise.",
                "A contract to purchase products from the company at a discount.",
                "B",
                "Owning a stock means you own a share (equity) in the company, representing fractional ownership of its assets and future earnings."
            ));

            Lesson l2 = lessonRepository.save(new Lesson(
                "How the Market Works",
                "### The Mechanics of Stock Exchanges\n\nThe stock market is a collection of exchanges (like the NYSE, Nasdaq, or NSE in India) where buyers and sellers meet to trade shares.\n\n#### Demand and Supply\nStock prices change based on **supply and demand**. If more people want to buy a stock (demand) than sell it (supply), the price moves up. If more people want to sell than buy, the price moves down.\n\n#### Order Types:\n- **Market Order**: Buys/Sells instantly at the best available current price.\n- **Limit Order**: Buys/Sells only at a specific price you set.",
                "BEGINNER", "Basics", 6
            ));
            quizRepository.save(new Quiz(
                l2.getId(),
                "If demand for a stock increases while supply remains constant, what happens to the price?",
                "The price goes down.",
                "The price remains exactly the same.",
                "The price goes up.",
                "The stock is delisted from the exchange.",
                "C",
                "Increased demand with constant supply means more buyers are competing for the same shares, driving the price higher."
            ));

            Lesson l3 = lessonRepository.save(new Lesson(
                "What is an IPO?",
                "### Initial Public Offering (IPO)\n\nAn **Initial Public Offering (IPO)** is the process by which a private company becomes a public company by offering its shares to the general public for the first time.\n\n#### The Primary vs. Secondary Market\n- **Primary Market**: The IPO stage. Investors buy shares directly from the company.\n- **Secondary Market**: The standard exchange trading. Investors trade shares among themselves (this is what you see on tickers daily).",
                "BEGINNER", "Basics", 6
            ));
            quizRepository.save(new Quiz(
                l3.getId(),
                "Where do investors trade stocks among themselves AFTER the IPO has concluded?",
                "In the Primary Market.",
                "In the Secondary Market.",
                "Directly at the company's headquarters.",
                "Through peer-to-peer cryptocurrency networks.",
                "B",
                "The secondary market (exchanges like NSE or NYSE) is where investors buy and sell shares among themselves after the company has already issued them in the primary market."
            ));

            // --- INTERMEDIATE ---
            Lesson l4 = lessonRepository.save(new Lesson(
                "Bull vs. Bear Markets",
                "### Market Sentiments\n\nThe market terms **Bull** and **Bear** describe how stock markets are performing overall.\n\n#### Bull Market (Charge Upward)\nCharacterized by optimism, investor confidence, and expectations that strong results will continue. Prices are **rising**.\n\n#### Bear Market (Hibernating Downward)\nCharacterized by widespread pessimism, fear, and falling stock prices (typically defined as a drop of **20% or more** from recent highs). Investors tend to sell off assets.",
                "INTERMEDIATE", "Market Cycles", 7
            ));
            quizRepository.save(new Quiz(
                l4.getId(),
                "A Bear Market is generally characterized by which of the following?",
                "Widespread optimism and rising share prices.",
                "A decline of 20% or more from recent highs accompanied by fear.",
                "A sudden pause in all trading activity.",
                "Rapid growth in startup tech valuations.",
                "B",
                "Bear markets reflect widespread economic pessimism, falling prices, and typically a drop of 20% or more from recent peaks."
            ));

            Lesson l5 = lessonRepository.save(new Lesson(
                "Mutual Funds & ETFs",
                "### Collective Investing\n\nFor investors who do not want to pick individual stocks, Mutual Funds and **Exchange Traded Funds (ETFs)** offer a diversified basket of stocks managed collectively.\n\n#### Mutual Funds\nManaged by a professional portfolio manager. Shares are bought/sold at the end of the day based on the **NAV (Net Asset Value)**.\n\n#### ETFs\nTypically track an index (like the Nifty 50 or S&P 500) and trade on exchanges throughout the day, just like individual stocks. They usually have **lower fees** than mutual funds.",
                "INTERMEDIATE", "Asset Types", 8
            ));
            quizRepository.save(new Quiz(
                l5.getId(),
                "Which of the following is a key advantage of ETFs over Mutual Funds?",
                "ETFs are managed only by government banks.",
                "ETFs can be bought and sold throughout the trading day like stocks.",
                "ETFs guarantee that you will never lose money.",
                "ETFs pay out high interest loans to buyers.",
                "B",
                "Unlike mutual funds which price only at the end of the day, ETFs trade on exchanges during market hours, giving investors real-time price flexibility."
            ));

            Lesson l6 = lessonRepository.save(new Lesson(
                "Risk & Diversification",
                "### The Golden Rule: Don't Put All Eggs in One Basket\n\n**Diversification** is the practice of spreading your investments across different sectors, industries, and asset classes to reduce risk.\n\n#### Sector Allocation\nIf all your money is in technology stocks and the tech sector crashes, your entire portfolio suffers. If you allocate across Tech, Banking, Energy, and FMCG, a crash in one sector will be cushioned by stability in others.",
                "INTERMEDIATE", "Risk Management", 8
            ));
            quizRepository.save(new Quiz(
                l6.getId(),
                "How does diversification lower overall investment risk?",
                "It guarantees a fixed return rate of 15% annually.",
                "It eliminates all market risks completely.",
                "It spreads risk across different assets so that a decline in one is offset by others.",
                "It forces you to invest only in foreign government bonds.",
                "C",
                "Diversification lowers risk by ensuring that poor performance in a single asset or sector doesn't drag down your entire portfolio."
            ));

            // --- ADVANCED ---
            Lesson l7 = lessonRepository.save(new Lesson(
                "Technical Analysis & Candlesticks",
                "### Reading Price Charts\n\n**Technical Analysis** is the study of historical price action and volume to predict future stock price movements.\n\n#### Candlestick Basics\nEach candle tells a story of price movement for a specific timeframe (e.g., 1 day):\n- **Body**: The range between Open and Close prices.\n- **Wicks (Shadows)**: The high and low prices reached during the day.\n- **Green Candle**: Close price was *higher* than Open.\n- **Red Candle**: Close price was *lower* than Open.",
                "ADVANCED", "Technical Analysis", 10
            ));
            quizRepository.save(new Quiz(
                l7.getId(),
                "In a standard daily candlestick chart, what does a green candle represent?",
                "The stock price closed lower than it opened.",
                "Trading in the stock was halted for the day.",
                "The stock price closed higher than it opened.",
                "The stock has paid out a dividend.",
                "C",
                "A green (or white) candlestick body indicates bullish sentiment, meaning the closing price was higher than the opening price."
            ));

            Lesson l8 = lessonRepository.save(new Lesson(
                "Fundamental Analysis & Valuation",
                "### Examining the Business Core\n\n**Fundamental Analysis** evaluates a stock by measuring its intrinsic value through financial statements, management capability, and economic factors.\n\n#### Key Metrics:\n- **P/E Ratio (Price-to-Earnings)**: Measures what you pay for ₹1 of earnings. High P/E might mean overvalued; low P/E might mean undervalued.\n- **D/E Ratio (Debt-to-Equity)**: Measures leverage. High debt means higher default risk during recessions.",
                "ADVANCED", "Fundamental Analysis", 10
            ));
            quizRepository.save(new Quiz(
                l8.getId(),
                "What is a high Debt-to-Equity (D/E) ratio typically indicative of?",
                "The company is highly profitable and cash-rich.",
                "The company relies heavily on debt to finance its growth, representing leverage risk.",
                "The company has no competition in its sector.",
                "The company pays out high dividends to shareholders.",
                "B",
                "A high D/E ratio shows the firm is financed heavily through leverage, which increases financial distress risk during market downturns."
            ));

            Lesson l9 = lessonRepository.save(new Lesson(
                "Stop Loss & Portfolio Management",
                "### Preserving Capital\n\n**Stop Loss** is an automated instruction given to your broker to sell a stock when it reaches a specific price, limiting your loss.\n\n#### The 2% Rule\nProfessional traders rarely risk more than **1% to 2%** of their total trading capital on a single trade. If you have ₹100,000, you set a stop loss so that you can lose a maximum of ₹2,000 if the trade goes wrong.",
                "ADVANCED", "Risk Management", 10
            ));
            quizRepository.save(new Quiz(
                l9.getId(),
                "What is the primary function of a Stop Loss order?",
                "To buy stocks at the cheapest possible price.",
                "To automatically sell a stock at a pre-set level to limit losses.",
                "To lock in profits at the peak of a bull market.",
                "To calculate brokerage and government taxes.",
                "B",
                "A stop-loss order is a risk-mitigation tool that executes a sell trade when a stock drops to a specific floor price, protecting the remaining capital."
            ));
        }
    }

    private void seedAchievements() {
        if (achievementRepository.count() == 0) {
            achievementRepository.save(new Achievement("FIRST_TRADE", "First Steps", "Completed your very first virtual stock trade.", "first_trade_badge", 100));
            achievementRepository.save(new Achievement("FIRST_PROFIT", "Profit Maker", "Successfully closed a stock trade for a profit.", "profit_badge", 150));
            achievementRepository.save(new Achievement("DIVERSIFIED_INVESTOR", "Diversified Investor", "Diversified holdings across at least 3 distinct sectors.", "diversification_badge", 200));
            achievementRepository.save(new Achievement("HUNDRED_TRADES", "Veteran Trader", "Executed 100 or more trades on the platform.", "veteran_badge", 500));
            achievementRepository.save(new Achievement("RISK_MASTER", "Risk Master", "Set your first stock price target alert.", "risk_badge", 150));
            achievementRepository.save(new Achievement("LONG_TERM_INVESTOR", "Long Term Investor", "Completed all learning center lessons.", "long_term_badge", 300));
        }
    }

    private void seedChallenges() {
        if (challengeRepository.count() == 0) {
            // Seed a dynamic set of daily challenges for several days
            challengeRepository.save(new Challenge(
                LocalDate.now(),
                "You have ₹50,000 available. The technology sector is undergoing a correction due to short-term earnings misses. Company A (TCS) is a tech leader down 10%. Company B (HUL) is a defensive FMCG leader currently trading at a premium. Where do you allocate your capital?",
                new BigDecimal("50000.00"),
                "Buy Company A (TCS) on the Tech dip.",
                "Buy Company B (HUL) for defensive stability.",
                "During a market sector correction, tech leaders like TCS usually bounce back because their core structural demand remains healthy. Buying the dip offers valuation upside. On the other hand, FMCG offers stability but lower growth. Both are viable, but buying the dip yields better historical returns for long-term investors.",
                100
            ));

            challengeRepository.save(new Challenge(
                LocalDate.now().plusDays(1),
                "A sudden interest rate hike is announced by the central bank. Company A is a highly leveraged infrastructure player with high debt. Company B is a cash-rich IT company with zero debt. How should you react?",
                new BigDecimal("30000.00"),
                "Invest in Company B (Cash-rich IT company).",
                "Invest in Company A (Leveraged infrastructure company).",
                "Interest rate hikes raise borrowing costs. Highly leveraged companies (Company A) will see their interest expense rise, eating into profits. Cash-rich companies (Company B) are unaffected and can earn more interest income on their cash piles. Choosing Company B is the safer, fundamental play.",
                100
            ));

            challengeRepository.save(new Challenge(
                LocalDate.now().minusDays(1),
                "You hold ₹40,000 of stock. The market has entered a Bear trend and your portfolio is down 8%. Should you panic-sell to cash or hold your long-term plan?",
                new BigDecimal("40000.00"),
                "Hold and continue regular long-term plan.",
                "Panic-sell everything to protect remaining cash.",
                "Historically, bear markets are temporary. Selling during a drop locks in paper losses. Long-term investors focus on accumulation and averaging down, rather than panic selling.",
                100
            ));
        }
    }
}
