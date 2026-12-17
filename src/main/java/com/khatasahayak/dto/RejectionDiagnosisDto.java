package com.khatasahayak.dto;

import java.util.List;

public class RejectionDiagnosisDto {
    private String primaryReason;
    private String plainExplanation;
    private List<String> weakOrMissingEvidence;
    private List<String> correctiveSteps;

    public String getPrimaryReason() { return primaryReason; }
    public void setPrimaryReason(String primaryReason) { this.primaryReason = primaryReason; }

    public String getPlainExplanation() { return plainExplanation; }
    public void setPlainExplanation(String plainExplanation) { this.plainExplanation = plainExplanation; }

    public List<String> getWeakOrMissingEvidence() { return weakOrMissingEvidence; }
    public void setWeakOrMissingEvidence(List<String> weakOrMissingEvidence) { this.weakOrMissingEvidence = weakOrMissingEvidence; }

    public List<String> getCorrectiveSteps() { return correctiveSteps; }
    public void setCorrectiveSteps(List<String> correctiveSteps) { this.correctiveSteps = correctiveSteps; }
}
