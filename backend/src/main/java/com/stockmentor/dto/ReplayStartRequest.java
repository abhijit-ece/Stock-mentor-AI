package com.stockmentor.dto;

public class ReplayStartRequest {
    private String startDate; // e.g. "2020-01-01"

    public ReplayStartRequest() {}

    public ReplayStartRequest(String startDate) {
        this.startDate = startDate;
    }

    public String getStartDate() { return startDate; }
    public void setStartDate(String startDate) { this.startDate = startDate; }
}
