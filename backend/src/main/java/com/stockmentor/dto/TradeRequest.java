package com.stockmentor.dto;

public class TradeRequest {
    private String symbol;
    private int quantity;
    private String type; // BUY or SELL
    private String reason;
    private String expectedResult;

    public TradeRequest() {}

    public TradeRequest(String symbol, int quantity, String type, String reason, String expectedResult) {
        this.symbol = symbol;
        this.quantity = quantity;
        this.type = type;
        this.reason = reason;
        this.expectedResult = expectedResult;
    }

    // Getters and Setters
    public String getSymbol() { return symbol; }
    public void setSymbol(String symbol) { this.symbol = symbol; }

    public int getQuantity() { return quantity; }
    public void setQuantity(int quantity) { this.quantity = quantity; }

    public String getType() { return type; }
    public void setType(String type) { this.type = type; }

    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }

    public String getExpectedResult() { return expectedResult; }
    public void setExpectedResult(String expectedResult) { this.expectedResult = expectedResult; }
}
