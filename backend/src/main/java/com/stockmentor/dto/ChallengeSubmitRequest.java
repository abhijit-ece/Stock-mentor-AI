package com.stockmentor.dto;

public class ChallengeSubmitRequest {
    private String choice; // A or B
    private String rationale; // user description explanation

    public ChallengeSubmitRequest() {}

    public ChallengeSubmitRequest(String choice, String rationale) {
        this.choice = choice;
        this.rationale = rationale;
    }

    public String getChoice() { return choice; }
    public void setChoice(String choice) { this.choice = choice; }

    public String getRationale() { return rationale; }
    public void setRationale(String rationale) { this.rationale = rationale; }
}
