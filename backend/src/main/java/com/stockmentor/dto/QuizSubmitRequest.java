package com.stockmentor.dto;

public class QuizSubmitRequest {
    private String selectedOption; // A, B, C, or D

    public QuizSubmitRequest() {}

    public QuizSubmitRequest(String selectedOption) {
        this.selectedOption = selectedOption;
    }

    public String getSelectedOption() { return selectedOption; }
    public void setSelectedOption(String selectedOption) { this.selectedOption = selectedOption; }
}
