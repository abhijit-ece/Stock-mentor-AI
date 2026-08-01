package com.stockmentor.dto;

public class ReplayOrderRequest {
    private String symbol;
    private int quantity;
    private String type; // BUY or SELL
    private String reason;

    public ReplayOrderRequest() {}

    public ReplayOrderRequest(String symbol, int quantity, String type, String reason) {
        this.symbol = symbol;
        this.quantity = quantity;
        this.type = type;
        this.reason = reason;
    }

    public String getSymbol() { return symbol; }
    public void setSymbol(String symbol) { this.symbol = symbol; }

    public int getQuantity() { return quantity; }
    public void setQuantity(int quantity) { this.quantity = quantity; }

    public String getType() { return type; }
    public void setType(String type) { this.type = type; }

    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }
}
